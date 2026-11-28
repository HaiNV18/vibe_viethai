import { STICKER_CATALOG } from '../config/stickers.js';
import { clearNode, el } from '../utils/dom.js';

export function createStickerPicker({ panelEl, toggleBtnEl, onSelectSticker }) {
  const gridEl = panelEl.querySelector('#sticker-grid');
  const closeBtn = panelEl.querySelector('#sticker-close-btn');

  function renderCatalog() {
    clearNode(gridEl);
    for (const sticker of STICKER_CATALOG) {
      const btn = el(
        'button',
        {
          type: 'button',
          className: 'sticker-option',
          'aria-label': `Gửi sticker ${sticker.label}`,
          onClick: () => {
            close();
            onSelectSticker(sticker.id);
          },
        },
        el('img', {
          src: sticker.assetPath,
          alt: sticker.label,
          loading: 'lazy',
        }),
        el('span', { className: 'sticker-option-label' }, sticker.label),
      );
      gridEl.appendChild(btn);
    }
  }

  function open() {
    panelEl.hidden = false;
    toggleBtnEl.setAttribute('aria-expanded', 'true');
    const firstBtn = gridEl.querySelector('button');
    firstBtn?.focus();
  }

  function close({ returnFocus = false } = {}) {
    if (panelEl.hidden) return;
    panelEl.hidden = true;
    toggleBtnEl.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      toggleBtnEl.focus();
    }
  }

  function toggle() {
    if (panelEl.hidden) {
      open();
    } else {
      close({ returnFocus: true });
    }
  }

  toggleBtnEl.addEventListener('click', toggle);
  closeBtn?.addEventListener('click', () => close({ returnFocus: true }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panelEl.hidden) {
      event.stopPropagation();
      close({ returnFocus: true });
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (panelEl.hidden) return;
    const target = event.target;
    if (!panelEl.contains(target) && !toggleBtnEl.contains(target)) {
      close();
    }
  });

  renderCatalog();

  return { open, close, toggle };
}
