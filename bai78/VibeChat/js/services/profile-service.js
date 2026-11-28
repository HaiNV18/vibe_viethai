import { getSupabaseClient } from '../config/supabase.js';
import { getSignedAvatarUrl } from './storage-service.js';
import { normalizeUsername, validateDisplayName, validateUsername } from '../utils/validation.js';

const PUBLIC_PROFILE_COLUMNS = 'id, username, display_name, avatar_path';
export const DEFAULT_AVATAR_URL = 'assets/avatars/default-avatar.svg';

async function attachAvatarUrl(profile) {
  if (!profile) return null;
  const avatarUrl = profile.avatar_path
    ? (await getSignedAvatarUrl(profile.avatar_path)) || DEFAULT_AVATAR_URL
    : DEFAULT_AVATAR_URL;
  return {
    ...profile,
    avatarUrl,
  };
}

export async function getProfile(userId) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error('Không thể tải hồ sơ người dùng.');
  }

  return attachAvatarUrl(data);
}

export async function ensureOwnProfile(user) {
  if (!user?.id) return null;
  const existing = await getProfile(user.id);
  if (existing) return existing;

  const fallbackName =
    typeof user.user_metadata?.display_name === 'string' && user.user_metadata.display_name.trim()
      ? user.user_metadata.display_name.trim().slice(0, 60)
      : 'Thành viên mới';

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: user.id,
        display_name: fallbackName,
      },
      { onConflict: 'id' },
    )
    .select(PUBLIC_PROFILE_COLUMNS)
    .single();

  if (error) {
    throw new Error('Không thể khởi tạo hồ sơ tài khoản.');
  }

  return attachAvatarUrl(data);
}

export async function updateOwnProfile(userId, { username, displayName, avatarPath }) {
  const nameCheck = validateDisplayName(displayName);
  if (!nameCheck.valid) {
    throw new Error(nameCheck.message);
  }

  let normalizedUsername = null;
  if (username !== undefined && username !== null && String(username).trim() !== '') {
    const usernameCheck = validateUsername(username);
    if (!usernameCheck.valid) {
      throw new Error(usernameCheck.message);
    }
    normalizedUsername = usernameCheck.value;
  } else {
    throw new Error('Vui lòng chọn một username để người khác có thể tìm thấy bạn.');
  }

  const updatePayload = {
    id: userId,
    username: normalizedUsername,
    display_name: nameCheck.value,
  };
  if (avatarPath !== undefined) {
    updatePayload.avatar_path = avatarPath;
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .upsert(updatePayload, { onConflict: 'id' })
    .select(PUBLIC_PROFILE_COLUMNS)
    .single();

  if (error) {
    if (error.code === '23505' || (error.message || '').toLowerCase().includes('duplicate')) {
      throw new Error('Username này đã có người sử dụng. Vui lòng chọn tên khác.');
    }
    throw new Error('Không thể cập nhật hồ sơ. Vui lòng thử lại.');
  }

  return attachAvatarUrl(data);
}

/**
 * Search users by username prefix/substring.
 * Never returns email or private fields (not stored in profiles and not selected).
 */
export async function searchUsersByUsername(rawQuery, currentUserId) {
  const cleaned = normalizeUsername(rawQuery).replace(/[^a-z0-9_]/g, '');
  if (!cleaned) return [];

  const supabase = getSupabaseClient();
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .not('username', 'is', null)
    .ilike('username', `%${cleaned}%`)
    .order('username', { ascending: true })
    .limit(20);

  if (currentUserId) {
    query = query.neq('id', currentUserId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error('Không thể tìm kiếm người dùng lúc này.');
  }

  return Promise.all((data || []).map(attachAvatarUrl));
}
