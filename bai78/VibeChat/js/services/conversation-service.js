import { getSupabaseClient } from '../config/supabase.js';
import { getSignedAvatarUrl } from './storage-service.js';
import { DEFAULT_AVATAR_URL } from './profile-service.js';

/**
 * Uses the security-definer RPC `get_or_create_direct_conversation`
 * so direct_key is computed on the server and duplicate 1-1 chats are impossible.
 */
export async function getOrCreateDirectConversation(otherUserId) {
  if (!otherUserId) {
    throw new Error('Thiếu thông tin người dùng đích.');
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('get_or_create_direct_conversation', {
    other_user_id: otherUserId,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Không thể mở cuộc trò chuyện.');
  }

  return data;
}

/**
 * Loads all direct conversations that the current user belongs to,
 * enriched with the peer's public profile and latest message preview.
 */
export async function listUserConversations(currentUserId) {
  const supabase = getSupabaseClient();

  const { data: myMemberships, error: memErr } = await supabase
    .from('conversation_members')
    .select('conversation_id, joined_at')
    .eq('user_id', currentUserId);

  if (memErr) {
    throw new Error('Không thể tải danh sách cuộc trò chuyện.');
  }

  const conversationIds = (myMemberships || []).map((row) => row.conversation_id);
  if (conversationIds.length === 0) {
    return [];
  }

  const [convRes, membersRes, messagesRes] = await Promise.all([
    supabase
      .from('conversations')
      .select('id, type, created_at')
      .in('id', conversationIds),
    supabase
      .from('conversation_members')
      .select('conversation_id, user_id, profiles:user_id (id, username, display_name, avatar_path)')
      .in('conversation_id', conversationIds),
    supabase
      .from('messages')
      .select('id, conversation_id, sender_id, message_type, content, sticker_id, created_at')
      .in('conversation_id', conversationIds)
      .order('created_at', { ascending: false })
      .limit(Math.max(50, conversationIds.length * 5)),
  ]);

  if (convRes.error || membersRes.error || messagesRes.error) {
    throw new Error('Không thể tải chi tiết các cuộc trò chuyện.');
  }

  const latestMessageByConv = new Map();
  for (const msg of messagesRes.data || []) {
    if (!latestMessageByConv.has(msg.conversation_id)) {
      latestMessageByConv.set(msg.conversation_id, msg);
    }
  }

  const peerByConv = new Map();
  for (const row of membersRes.data || []) {
    if (row.user_id !== currentUserId) {
      const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      peerByConv.set(row.conversation_id, profile || {
        id: row.user_id,
        username: null,
        display_name: 'Người dùng',
        avatar_path: null,
      });
    }
  }

  const enriched = await Promise.all(
    (convRes.data || []).map(async (conv) => {
      const peer = peerByConv.get(conv.id) || {
        id: null,
        username: null,
        display_name: 'Cuộc trò chuyện',
        avatar_path: null,
      };
      const avatarUrl = peer.avatar_path
        ? (await getSignedAvatarUrl(peer.avatar_path)) || DEFAULT_AVATAR_URL
        : DEFAULT_AVATAR_URL;
      const lastMessage = latestMessageByConv.get(conv.id) || null;
      const sortTimestamp = lastMessage?.created_at || conv.created_at;

      return {
        id: conv.id,
        type: conv.type,
        created_at: conv.created_at,
        peer: {
          ...peer,
          avatarUrl,
        },
        lastMessage,
        sortTimestamp,
      };
    }),
  );

  enriched.sort((a, b) => new Date(b.sortTimestamp).getTime() - new Date(a.sortTimestamp).getTime());
  return enriched;
}

/**
 * Subscribe to new conversations where currentUserId is added as a member.
 */
export function subscribeToMembershipChanges(currentUserId, onMembershipInserted) {
  const supabase = getSupabaseClient();
  const channel = supabase
    .channel(`user-memberships:${currentUserId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'conversation_members',
        filter: `user_id=eq.${currentUserId}`,
      },
      (payload) => {
        onMembershipInserted(payload.new);
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
