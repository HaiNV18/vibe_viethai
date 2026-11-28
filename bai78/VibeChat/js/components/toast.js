import { el } from '../utils/dom.js';

let toastRegion = null;

function ensureToastRegion() {
  if (toastRegion && document.body.contains(toastRegion)) {
    return toastRegion;
  }
  toastRegion = document.getElementById('toast-region');
  if (!toastRegion) {
    toastRegion = el('div', {
      id: 'toast-region',
      className: 'toast-region',
      role: 'status',
      'aria-live': 'polite',
      'aria-atomic': 'false',
    });
    document.body.appendChild(toastRegion);
  }
  return toastRegion;
}

export function showToast(message, { type = 'info', durationMs = 4000 } = {}) {
  const region = ensureToastRegion();
  const item = el(
    'div',
    {
      className: `toast-item toast-${type}`,
      role: type === 'error' ? 'alert' : 'status',
    },
    el('span', {}, message),
    el(
      'button',
      {
        type: 'button',
        className: 'btn-icon',
        'aria-label': 'Đóng thông báo',
        onClick: () => item.remove(),
      },
      '✕',
    ),
  );

  region.appendChild(item);

  if (durationMs > 0) {
    setTimeout(() => {
      item.remove();
    }, durationMs);
  }
}
