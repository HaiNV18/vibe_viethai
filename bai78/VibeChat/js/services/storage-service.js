import { getSupabaseClient } from '../config/supabase.js';
import {
  ALLOWED_AVATAR_IMAGE_TYPES,
  ALLOWED_CHAT_IMAGE_TYPES,
  MAX_AVATAR_IMAGE_BYTES,
  MAX_CHAT_IMAGE_BYTES,
  mimeTypeToExtension,
  validateImageFile,
} from '../utils/validation.js';

const CHAT_BUCKET = 'chat-attachments';
const AVATAR_BUCKET = 'avatars';
const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour
const CACHE_BUFFER_MS = 5 * 60 * 1000; // refresh 5 min before expiry

const signedUrlCache = new Map();

function createRandomUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

async function getSignedUrl(bucket, filePath) {
  if (!filePath) return null;

  const cacheKey = `${bucket}:${filePath}`;
  const cached = signedUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.url;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    throw new Error('Không thể tạo liên kết tạm thời để xem ảnh.');
  }

  signedUrlCache.set(cacheKey, {
    url: data.signedUrl,
    expiresAt: Date.now() + SIGNED_URL_TTL_SECONDS * 1000 - CACHE_BUFFER_MS,
  });

  return data.signedUrl;
}

export async function uploadChatImage(conversationId, file) {
  const check = validateImageFile(file, {
    allowedTypes: ALLOWED_CHAT_IMAGE_TYPES,
    maxBytes: MAX_CHAT_IMAGE_BYTES,
  });
  if (!check.valid) {
    throw new Error(check.message);
  }

  const ext = mimeTypeToExtension(file.type);
  const filePath = `${conversationId}/${createRandomUuid()}.${ext}`;

  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from(CHAT_BUCKET).upload(filePath, file, {
    contentType: file.type,
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error('Tải ảnh lên thất bại. Vui lòng kiểm tra quyền truy cập hoặc dung lượng ảnh.');
  }

  return filePath;
}

export async function removeChatImage(filePath) {
  if (!filePath) return;
  const supabase = getSupabaseClient();
  await supabase.storage.from(CHAT_BUCKET).remove([filePath]);
  signedUrlCache.delete(`${CHAT_BUCKET}:${filePath}`);
}

export async function getSignedChatImageUrl(filePath) {
  return getSignedUrl(CHAT_BUCKET, filePath);
}

export async function uploadAvatarImage(userId, file) {
  const check = validateImageFile(file, {
    allowedTypes: ALLOWED_AVATAR_IMAGE_TYPES,
    maxBytes: MAX_AVATAR_IMAGE_BYTES,
  });
  if (!check.valid) {
    throw new Error(check.message);
  }

  const ext = mimeTypeToExtension(file.type);
  const filePath = `${userId}/${createRandomUuid()}.${ext}`;

  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(filePath, file, {
    contentType: file.type,
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error('Tải ảnh đại diện thất bại. Vui lòng thử lại.');
  }

  return filePath;
}

export async function getSignedAvatarUrl(avatarPath) {
  if (!avatarPath) return null;
  try {
    return await getSignedUrl(AVATAR_BUCKET, avatarPath);
  } catch {
    return null;
  }
}

export function clearSignedUrlCache() {
  signedUrlCache.clear();
}
