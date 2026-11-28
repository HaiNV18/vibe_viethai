import { getSupabaseClient } from '../config/supabase.js';
import { getStickerById } from '../config/stickers.js';
import { getCurrentUser } from './auth-service.js';
import { removeChatImage, uploadChatImage } from './storage-service.js';
import { validateMessageText } from '../utils/validation.js';

const MESSAGE_COLUMNS =
  'id, conversation_id, sender_id, message_type, content, file_path, sticker_id, created_at';

export const DEFAULT_PAGE_SIZE = 40;

/**
 * Pagination-ready query: fetches latest `limit` messages (or older than `beforeCreatedAt`)
 * and returns them in chronological ascending order.
 */
export async function fetchMessages(
  conversationId,
  { limit = DEFAULT_PAGE_SIZE, beforeCreatedAt = null } = {},
) {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('messages')
    .select(MESSAGE_COLUMNS)
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(limit + 1);

  if (beforeCreatedAt) {
    query = query.lt('created_at', beforeCreatedAt);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error('Không thể tải lịch sử tin nhắn.');
  }

  const rows = data || [];
  const hasMore = rows.length > limit;
  const trimmed = hasMore ? rows.slice(0, limit) : rows;

  return {
    messages: trimmed.reverse(),
    hasMore,
  };
}

export async function sendTextMessage(conversationId, rawText) {
  const check = validateMessageText(rawText);
  if (!check.valid) {
    throw new Error(check.message);
  }

  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'text',
      content: check.value,
    })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) {
    throw new Error('Gửi tin nhắn thất bại. Vui lòng thử lại.');
  }

  return data;
}

/**
 * Validates and uploads image to private bucket `chat-attachments`, then inserts the message.
 * Cleans up the uploaded object if the database insert fails (prevents orphaned files).
 */
export async function sendImageMessage(conversationId, file) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }

  const filePath = await uploadChatImage(conversationId, file);

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'image',
      file_path: filePath,
    })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) {
    // Cleanup orphaned uploaded file if message insertion fails
    await removeChatImage(filePath).catch(() => {});
    throw new Error('Không thể lưu tin nhắn ảnh. Tệp tải lên đã được dọn dẹp.');
  }

  return data;
}

export async function sendStickerMessage(conversationId, stickerId) {
  const sticker = getStickerById(stickerId);
  if (!sticker) {
    throw new Error('Sticker không hợp lệ hoặc không thuộc thư viện.');
  }

  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'sticker',
      sticker_id: sticker.id,
    })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) {
    throw new Error('Gửi sticker thất bại. Vui lòng thử lại.');
  }

  return data;
}

/**
 * Subscribes to realtime INSERT events on `messages` for a single conversation.
 * Returns an unsubscribe function that must be called when switching chats or unloading.
 */
export function subscribeToConversationMessages(
  conversationId,
  { onInsert, onStatusChange } = {},
) {
  const supabase = getSupabaseClient();
  const channelName = `conversation-messages:${conversationId}:${Date.now()}`;

  const channel = supabase
    .channel(channelName)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        if (payload?.new && typeof onInsert === 'function') {
          onInsert(payload.new);
        }
      },
    )
    .subscribe((status) => {
      if (typeof onStatusChange === 'function') {
        onStatusChange(status);
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
