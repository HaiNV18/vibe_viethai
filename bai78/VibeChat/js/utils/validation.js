export const MAX_TEXT_LENGTH = 2000;
export const MAX_CHAT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AVATAR_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_CHAT_IMAGE_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_AVATAR_IMAGE_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase();
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) {
    return { valid: false, message: 'Vui lòng nhập địa chỉ email.' };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, message: 'Email chưa đúng định dạng (ví dụ: ban@example.com).' };
  }
  return { valid: true, value: trimmed };
}

export function validatePassword(password) {
  const value = String(password || '');
  if (value.length < 6) {
    return { valid: false, message: 'Mật khẩu cần ít nhất 6 ký tự.' };
  }
  if (value.length > 128) {
    return { valid: false, message: 'Mật khẩu tối đa 128 ký tự.' };
  }
  return { valid: true, value };
}

export function validateUsername(raw) {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return { valid: false, message: 'Vui lòng nhập username.' };
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      message: 'Username dài 3–24 ký tự, chỉ gồm chữ thường (a-z), số (0-9) và dấu gạch dưới (_).',
    };
  }
  return { valid: true, value: normalized };
}

export function validateDisplayName(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { valid: false, message: 'Vui lòng nhập tên hiển thị.' };
  }
  if (trimmed.length > 60) {
    return { valid: false, message: 'Tên hiển thị tối đa 60 ký tự.' };
  }
  return { valid: true, value: trimmed };
}

export function validateMessageText(raw) {
  const text = String(raw || '');
  const trimmed = text.trim();
  if (!trimmed) {
    return { valid: false, message: 'Tin nhắn không được để trống.' };
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return {
      valid: false,
      message: `Tin nhắn vượt quá giới hạn ${MAX_TEXT_LENGTH} ký tự.`,
    };
  }
  return { valid: true, value: trimmed };
}

export function validateImageFile(
  file,
  { allowedTypes = ALLOWED_CHAT_IMAGE_TYPES, maxBytes = MAX_CHAT_IMAGE_BYTES } = {},
) {
  if (!file || !(file instanceof File)) {
    return { valid: false, message: 'Chưa chọn tệp ảnh hợp lệ.' };
  }
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: 'Chỉ hỗ trợ ảnh định dạng JPG, PNG, WebP hoặc GIF.',
    };
  }
  if (file.size <= 0) {
    return { valid: false, message: 'Tệp ảnh rỗng hoặc bị lỗi.' };
  }
  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      message: `Dung lượng ảnh vượt quá giới hạn ${maxMb} MB.`,
    };
  }
  return { valid: true, value: file };
}

export function mimeTypeToExtension(mimeType) {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    default:
      return 'bin';
  }
}
