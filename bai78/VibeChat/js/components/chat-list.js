import { clearNode, el } from '../utils/dom.js';
import { formatConversationTime } from '../utils/format-date.js';
import { getStickerById } from '../config/stickers.js';
import { DEFAULT_AVATAR_URL } from '../services/profile-service.js';

function getPreviewText(lastMessage, currentUserId) {
  if (!lastMessage) {
    return 'Bắt đầu cuộc trò chuyện mới';
  }
  const prefix = lastMessage.sender_id === currentUserId ? 'Bạn: ' : '';
  if (lastMessage.message_type === 'image') {
    return `${prefix}[Hình ảnh]`;
  }
  if (lastMessage.message_type === 'sticker') {
    const sticker = getStickerById(lastMessage.sticker_id);
    return `${prefix}[Sticker${sticker ? `: ${sticker.label}` : ''}]`;
  }
  return `${prefix}${lastMessage.content || ''}`;
}

export function createChatList({ listEl, filterInputEl, onSelectConversation, onOpenNewChat }) {
  let conversations = [];
  let activeConversationId = null;
  let currentUserId = null;
  let filterQuery = '';
  let isLoading = false;
  let errorText = null;

  filterInputEl?.addEventListener('input', () => {
    filterQuery = filterInputEl.value.trim().toLowerCase();
    render();
  });

  function renderLoading() {
    clearNode(listEl);
    for (let i = 0; i < 5; i += 1) {
      listEl.appendChild(
        el(
          'div',
          { className: 'skeleton-row', 'aria-hidden': 'true' },
          el('div', { className: 'skeleton-circle' }),
          el(
            'div',
            { className: 'skeleton-lines' },
            el('div', { className: 'skeleton-line short' }),
            el('div', { className: 'skeleton-line' }),
          ),
        ),
      );
    }
  }

  function render() {
    if (isLoading) {
      renderLoading();
      return;
    }

    clearNode(listEl);

    if (errorText) {
      listEl.appendChild(
        el(
          'div',
          { className: 'alert-banner alert-error', role: 'alert' },
          errorText,
        ),
      );
      return;
    }

    const filtered = conversations.filter((conv) => {
      if (!filterQuery) return true;
      const name = (conv.peer?.display_name || '').toLowerCase();
      const uname = (conv.peer?.username || '').toLowerCase();
      return name.includes(filterQuery) || uname.includes(filterQuery);
    });

    if (conversations.length === 0) {
      listEl.appendChild(
        el(
          'div',
          { className: 'empty-state' },
          el('p', { className: 'empty-state-title' }, 'Chưa có cuộc trò chuyện nào'),
          el(
            'p',
            { className: 'empty-state-desc' },
            'Tìm bạn bè theo username để bắt đầu nhắn tin 1-1 ngay.',
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              onClick: () => onOpenNewChat?.(),
            },
            'Tìm người dùng',
          ),
        ),
      );
      return;
    }

    if (filtered.length === 0) {
      listEl.appendChild(
        el(
          'div',
          { className: 'empty-state' },
          el('p', { className: 'empty-state-desc' }, 'Không tìm thấy hội thoại phù hợp.'),
        ),
      );
      return;
    }

    const ul = el('ul', { role: 'list', 'aria-label': 'Danh sách cuộc trò chuyện' });

    for (const conv of filtered) {
      const isActive = conv.id === activeConversationId;
      const peerName = conv.peer?.display_name || conv.peer?.username || 'Người dùng';
      const avatarSrc = conv.peer?.avatarUrl || DEFAULT_AVATAR_URL;
      const timeLabel = formatConversationTime(conv.sortTimestamp);
      const previewText = getPreviewText(conv.lastMessage, currentUserId);

      const button = el(
        'button',
        {
          type: 'button',
          className: `conversation-item${isActive ? ' is-active' : ''}`,
          'aria-current': isActive ? 'true' : null,
          onClick: () => onSelectConversation(conv.id),
        },
        el('img', {
          className: 'avatar',
          src: avatarSrc,
          alt: `Ảnh đại diện của ${peerName}`,
          loading: 'lazy',
        }),
        el(
          'div',
          { className: 'conversation-meta' },
          el(
            'div',
            { className: 'conversation-top-row' },
            el('span', { className: 'conversation-name' }, peerName),
            el('span', { className: 'conversation-time' }, timeLabel),
          ),
          el('span', { className: 'conversation-preview' }, previewText),
        ),
      );

      ul.appendChild(el('li', {}, button));
    }

    listEl.appendChild(ul);
  }

  return {
    setLoading(loading) {
      isLoading = loading;
      if (loading) errorText = null;
      render();
    },
    setError(message) {
      isLoading = false;
      errorText = message;
      render();
    },
    setData({ items, activeId, userId }) {
      isLoading = false;
      errorText = null;
      conversations = Array.isArray(items) ? items : [];
      if (activeId !== undefined) activeConversationId = activeId;
      if (userId !== undefined) currentUserId = userId;
      render();
    },
    setActive(activeId) {
      activeConversationId = activeId;
      render();
    },
  };
}
