import { clearNode, el } from '../utils/dom.js';
import { DEFAULT_AVATAR_URL, searchUsersByUsername } from '../services/profile-service.js';

export function createUserSearchModal({ dialogEl, getCurrentUserId, onSelectUser }) {
  const formEl = dialogEl.querySelector('#user-search-form');
  const inputEl = dialogEl.querySelector('#user-search-input');
  const resultsEl = dialogEl.querySelector('#user-search-results');
  const statusEl = dialogEl.querySelector('#user-search-status');
  const closeBtn = dialogEl.querySelector('#user-search-close-btn');

  let debounceTimer = null;
  let activeRequestId = 0;

  closeBtn?.addEventListener('click', () => dialogEl.close());

  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
    clearTimeout(debounceTimer);
  });

  function setStatus(text, isError = false) {
    statusEl.textContent = text || '';
    statusEl.hidden = !text;
    statusEl.className = isError ? 'alert-banner alert-error' : 'field-hint';
  }

  async function runSearch(query) {
    const trimmed = String(query || '').trim();
    clearNode(resultsEl);

    if (!trimmed) {
      setStatus('Nhập username (ví dụ: minhtran) để tìm người dùng.');
      return;
    }

    const requestId = ++activeRequestId;
    setStatus('Đang tìm kiếm...');

    try {
      const users = await searchUsersByUsername(trimmed, getCurrentUserId());
      if (requestId !== activeRequestId) return;

      if (users.length === 0) {
        setStatus('Không tìm thấy người dùng nào khớp với username này.');
        return;
      }

      setStatus(`Tìm thấy ${users.length} người dùng.`);

      for (const user of users) {
        const displayName = user.display_name || user.username || 'Người dùng';
        const row = el(
          'li',
          { className: 'search-result-row' },
          el(
            'div',
            { className: 'search-result-user' },
            el('img', {
              className: 'avatar avatar-sm',
              src: user.avatarUrl || DEFAULT_AVATAR_URL,
              alt: `Ảnh đại diện của ${displayName}`,
            }),
            el(
              'div',
              { className: 'profile-summary-text' },
              el('span', { className: 'profile-summary-name' }, displayName),
              el('span', { className: 'profile-summary-handle' }, `@${user.username}`),
            ),
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              onClick: async (event) => {
                const btn = event.currentTarget;
                btn.disabled = true;
                btn.textContent = 'Đang mở...';
                try {
                  await onSelectUser(user);
                  dialogEl.close();
                } catch (err) {
                  setStatus(err.message || 'Không thể bắt đầu cuộc trò chuyện.', true);
                  btn.disabled = false;
                  btn.textContent = 'Nhắn tin';
                }
              },
            },
            'Nhắn tin',
          ),
        );
        resultsEl.appendChild(row);
      }
    } catch (err) {
      if (requestId !== activeRequestId) return;
      setStatus(err.message || 'Lỗi khi tìm kiếm người dùng.', true);
    }
  }

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    clearTimeout(debounceTimer);
    runSearch(inputEl.value);
  });

  inputEl.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      runSearch(inputEl.value);
    }, 280);
  });

  return {
    open() {
      inputEl.value = '';
      clearNode(resultsEl);
      setStatus('Nhập username (chữ thường, số hoặc dấu _) để tìm bạn bè.');
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
      inputEl.focus();
    },
  };
}
