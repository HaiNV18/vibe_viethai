import { clearNode, el } from '../utils/dom.js';
import {
  formatDayDivider,
  formatMessageTime,
  isSameDay,
  shouldGroupWithPrevious,
} from '../utils/format-date.js';
import { getStickerById } from '../config/stickers.js';
import { getSignedChatImageUrl } from '../services/storage-service.js';

export function createMessageList({ viewportEl, onOpenImage, onLoadMore, onRetryMessage }) {
  let messages = [];
  let failedMessages = [];
  let currentUserId = null;
  let peerName = 'Đối phương';
  let isLoading = false;
  let hasMore = false;
  let isLoadingMore = false;
  let errorText = null;
  const knownIds = new Set();

  function isNearBottom() {
    const threshold = 120;
    return viewportEl.scrollHeight - viewportEl.scrollTop - viewportEl.clientHeight <= threshold;
  }

  function scrollToBottom() {
    viewportEl.scrollTop = viewportEl.scrollHeight;
  }

  function renderImageBubble(message) {
    const bubble = el('div', { className: 'message-bubble is-image' });
    const placeholder = el('div', { className: 'message-image-placeholder' }, 'Đang tải ảnh...');
    bubble.appendChild(placeholder);

    if (message.previewUrl) {
      renderLoadedImage(bubble, message.previewUrl, 'Ảnh đang gửi');
      return bubble;
    }

    getSignedChatImageUrl(message.file_path)
      .then((signedUrl) => {
        if (!bubble.isConnected) return;
        renderLoadedImage(bubble, signedUrl, 'Ảnh trong tin nhắn');
      })
      .catch(() => {
        if (!bubble.isConnected) return;
        clearNode(bubble);
        bubble.appendChild(
          el(
            'div',
            { className: 'message-image-placeholder' },
            'Không thể tải ảnh (hết hạn hoặc không có quyền).',
          ),
        );
      });

    return bubble;
  }

  function renderLoadedImage(container, url, altText) {
    clearNode(container);
    const img = el('img', {
      className: 'message-image',
      src: url,
      alt: altText,
      loading: 'lazy',
    });
    const btn = el(
      'button',
      {
        type: 'button',
        className: 'message-image-btn',
        'aria-label': 'Mở xem ảnh kích thước lớn',
        onClick: () => onOpenImage?.(url, altText),
      },
      img,
    );
    container.appendChild(btn);
  }

  function renderStickerBubble(message) {
    const sticker = getStickerById(message.sticker_id);
    if (!sticker) {
      return el(
        'div',
        { className: 'message-sticker-fallback' },
        'Sticker không còn tồn tại trong thư viện.',
      );
    }

    return el(
      'div',
      { className: 'message-sticker-wrap' },
      el('img', {
        className: 'message-sticker',
        src: sticker.assetPath,
        alt: `Sticker: ${sticker.label}`,
        loading: 'lazy',
      }),
    );
  }

  function renderMessageNode(message, prevMessage, nextMessage) {
    const isOwn = message.sender_id === currentUserId;
    const groupedWithPrev = shouldGroupWithPrevious(prevMessage, message);
    const groupedWithNext = shouldGroupWithPrevious(message, nextMessage);

    const row = el('div', {
      className: `message-row ${isOwn ? 'is-own' : 'is-other'}${groupedWithPrev ? '' : ' is-grouped-start'}`,
      dataset: { messageId: message.id },
    });

    if (!isOwn && !groupedWithPrev) {
      row.appendChild(el('span', { className: 'message-sender' }, peerName));
    }

    let contentNode;
    if (message.message_type === 'image') {
      contentNode = renderImageBubble(message);
    } else if (message.message_type === 'sticker') {
      contentNode = renderStickerBubble(message);
    } else {
      // Safe text rendering via textContent (through el()) — never HTML
      contentNode = el('div', { className: 'message-bubble' }, message.content || '');
    }

    row.appendChild(contentNode);

    if (message._failed) {
      row.appendChild(
        el(
          'div',
          { className: 'message-meta-line' },
          el(
            'span',
            { className: 'message-failed-bar', role: 'alert' },
            'Gửi thất bại',
            el(
              'button',
              {
                type: 'button',
                className: 'retry-btn',
                onClick: () => onRetryMessage?.(message),
              },
              'Thử lại',
            ),
          ),
        ),
      );
    } else if (!groupedWithNext) {
      row.appendChild(
        el(
          'div',
          { className: 'message-meta-line' },
          el('time', { datetime: message.created_at }, formatMessageTime(message.created_at)),
        ),
      );
    }

    return row;
  }

  function render({ preserveScroll = false, forceScrollBottom = false } = {}) {
    const prevScrollHeight = viewportEl.scrollHeight;
    const prevScrollTop = viewportEl.scrollTop;
    const wasNearBottom = isNearBottom();

    clearNode(viewportEl);

    if (isLoading) {
      viewportEl.appendChild(
        el(
          'div',
          { className: 'empty-state', role: 'status' },
          el('p', { className: 'empty-state-desc' }, 'Đang tải lịch sử tin nhắn...'),
        ),
      );
      return;
    }

    if (errorText) {
      viewportEl.appendChild(
        el('div', { className: 'alert-banner alert-error', role: 'alert' }, errorText),
      );
      return;
    }

    const allMessages = [...messages, ...failedMessages];

    if (allMessages.length === 0) {
      viewportEl.appendChild(
        el(
          'div',
          { className: 'empty-state' },
          el('p', { className: 'empty-state-title' }, 'Hãy gửi lời chào đầu tiên!'),
          el(
            'p',
            { className: 'empty-state-desc' },
            'Bạn có thể gửi tin nhắn văn bản, chia sẻ ảnh hoặc gửi sticker cho người này.',
          ),
        ),
      );
      return;
    }

    if (hasMore) {
      const loadBtn = el(
        'button',
        {
          type: 'button',
          className: 'btn btn-secondary btn-sm',
          disabled: isLoadingMore,
          onClick: () => onLoadMore?.(),
        },
        isLoadingMore ? 'Đang tải thêm...' : 'Tải tin nhắn cũ hơn',
      );
      viewportEl.appendChild(el('div', { className: 'load-more-wrap' }, loadBtn));
    }

    for (let i = 0; i < allMessages.length; i += 1) {
      const msg = allMessages[i];
      const prev = i > 0 ? allMessages[i - 1] : null;
      const next = i < allMessages.length - 1 ? allMessages[i + 1] : null;

      if (!prev || !isSameDay(prev.created_at, msg.created_at)) {
        viewportEl.appendChild(
          el(
            'div',
            { className: 'day-divider' },
            el('span', { className: 'day-divider-label' }, formatDayDivider(msg.created_at)),
          ),
        );
      }

      viewportEl.appendChild(renderMessageNode(msg, prev, next));
    }

    if (preserveScroll) {
      const delta = viewportEl.scrollHeight - prevScrollHeight;
      viewportEl.scrollTop = prevScrollTop + delta;
    } else if (forceScrollBottom || wasNearBottom) {
      scrollToBottom();
    }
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
    setMessages({ items, userId, peerDisplayName, more = false }) {
      isLoading = false;
      isLoadingMore = false;
      errorText = null;
      currentUserId = userId;
      peerName = peerDisplayName || 'Đối phương';
      hasMore = more;
      failedMessages = [];
      knownIds.clear();
      messages = [];

      for (const msg of items || []) {
        if (!knownIds.has(msg.id)) {
          knownIds.add(msg.id);
          messages.push(msg);
        }
      }

      render({ forceScrollBottom: true });
    },
    prependOlderMessages(olderItems, more) {
      isLoadingMore = false;
      hasMore = more;
      const uniqueOlder = [];
      for (const msg of olderItems || []) {
        if (!knownIds.has(msg.id)) {
          knownIds.add(msg.id);
          uniqueOlder.push(msg);
        }
      }
      messages = [...uniqueOlder, ...messages];
      render({ preserveScroll: true });
    },
    setLoadingMore(loadingMore) {
      isLoadingMore = loadingMore;
      render({ preserveScroll: true });
    },
    /**
     * Deduplicated append: safe when both insert response and realtime INSERT event arrive.
     */
    appendMessage(message) {
      if (!message?.id || knownIds.has(message.id)) return false;
      knownIds.add(message.id);
      messages.push(message);
      render({ forceScrollBottom: message.sender_id === currentUserId });
      return true;
    },
    addFailedMessage(failedEntry) {
      failedMessages.push({
        ...failedEntry,
        _failed: true,
      });
      render({ forceScrollBottom: true });
    },
    removeFailedMessage(localId) {
      failedMessages = failedMessages.filter((item) => item.id !== localId);
      render();
    },
    getOldestTimestamp() {
      return messages.length > 0 ? messages[0].created_at : null;
    },
  };
}
