const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const shortDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
});

const fullDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

function toDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isSameDay(a, b) {
  const d1 = toDate(a);
  const d2 = toDate(b);
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function formatMessageTime(isoString) {
  const date = toDate(isoString);
  if (!date) return '';
  return timeFormatter.format(date);
}

export function formatConversationTime(isoString) {
  const date = toDate(isoString);
  if (!date) return '';

  const now = new Date();
  if (isSameDay(date, now)) {
    return timeFormatter.format(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return 'Hôm qua';
  }

  return shortDateFormatter.format(date);
}

export function formatDayDivider(isoString) {
  const date = toDate(isoString);
  if (!date) return '';

  const now = new Date();
  if (isSameDay(date, now)) {
    return 'Hôm nay';
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return 'Hôm qua';
  }

  return fullDateFormatter.format(date);
}

/**
 * Groups consecutive messages from the same sender within 5 minutes
 * to keep timestamps clean and uncluttered.
 */
export function shouldGroupWithPrevious(prevMessage, currentMessage) {
  if (!prevMessage || !currentMessage) return false;
  if (prevMessage.sender_id !== currentMessage.sender_id) return false;
  if (!isSameDay(prevMessage.created_at, currentMessage.created_at)) return false;

  const t1 = toDate(prevMessage.created_at)?.getTime();
  const t2 = toDate(currentMessage.created_at)?.getTime();
  if (!t1 || !t2) return false;

  return Math.abs(t2 - t1) <= 5 * 60 * 1000;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
