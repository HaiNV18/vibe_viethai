/**
 * Native <dialog closedby="any"> lightbox for viewing full-size chat images.
 */
export function createImageLightbox(dialogEl) {
  const imgEl = dialogEl.querySelector('#lightbox-image');
  const closeBtn = dialogEl.querySelector('#lightbox-close-btn');

  closeBtn?.addEventListener('click', () => {
    dialogEl.close();
  });

  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
    if (imgEl) {
      imgEl.removeAttribute('src');
      imgEl.alt = '';
    }
  });

  return {
    open(src, altText = 'Ảnh trong cuộc trò chuyện') {
      if (!src || !imgEl) return;
      imgEl.src = src;
      imgEl.alt = altText;
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    },
    close() {
      if (dialogEl.open) {
        dialogEl.close();
      }
    },
  };
}
