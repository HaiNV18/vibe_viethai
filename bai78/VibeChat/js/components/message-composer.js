import { formatFileSize } from '../utils/format-date.js';
import {
  ALLOWED_CHAT_IMAGE_TYPES,
  MAX_CHAT_IMAGE_BYTES,
  validateImageFile,
  validateMessageText,
} from '../utils/validation.js';
import { createStickerPicker } from './sticker-picker.js';
import { showToast } from './toast.js';

export function createMessageComposer({
  formEl,
  textareaEl,
  sendBtnEl,
  fileInputEl,
  attachBtnEl,
  previewStripEl,
  previewImgEl,
  previewNameEl,
  previewSizeEl,
  previewRemoveBtnEl,
  stickerPanelEl,
  stickerBtnEl,
  onSendText,
  onSendImage,
  onSendSticker,
}) {
  let pendingFile = null;
  let pendingPreviewUrl = null;
  let isBusy = false;

  const stickerPicker = createStickerPicker({
    panelEl: stickerPanelEl,
    toggleBtnEl: stickerBtnEl,
    onSelectSticker: async (stickerId) => {
      if (isBusy) return;
      setBusy(true, 'Đang gửi...');
      try {
        await onSendSticker(stickerId);
      } finally {
        setBusy(false);
      }
    },
  });

  function autoResize() {
    textareaEl.style.height = 'auto';
    textareaEl.style.height = `${Math.min(textareaEl.scrollHeight, 132)}px`;
  }

  function clearPendingImage() {
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
      pendingPreviewUrl = null;
    }
    pendingFile = null;
    fileInputEl.value = '';
    previewImgEl.removeAttribute('src');
    previewNameEl.textContent = '';
    previewSizeEl.textContent = '';
    previewStripEl.hidden = true;
    updateSendButtonState();
  }

  function updateSendButtonState() {
    const hasText = textareaEl.value.trim().length > 0;
    const hasImage = Boolean(pendingFile);
    sendBtnEl.disabled = isBusy || (!hasText && !hasImage);
  }

  function setBusy(busy, label = 'Gửi') {
    isBusy = busy;
    textareaEl.disabled = busy;
    attachBtnEl.disabled = busy;
    stickerBtnEl.disabled = busy;
    sendBtnEl.textContent = busy ? label : 'Gửi';
    updateSendButtonState();
  }

  attachBtnEl.addEventListener('click', () => {
    stickerPicker.close();
    fileInputEl.click();
  });

  fileInputEl.addEventListener('change', () => {
    const file = fileInputEl.files?.[0];
    if (!file) return;

    const check = validateImageFile(file, {
      allowedTypes: ALLOWED_CHAT_IMAGE_TYPES,
      maxBytes: MAX_CHAT_IMAGE_BYTES,
    });
    if (!check.valid) {
      showToast(check.message, { type: 'error' });
      fileInputEl.value = '';
      return;
    }

    clearPendingImage();
    pendingFile = file;
    pendingPreviewUrl = URL.createObjectURL(file);
    previewImgEl.src = pendingPreviewUrl;
    previewImgEl.alt = `Xem trước ảnh ${file.name}`;
    previewNameEl.textContent = file.name;
    previewSizeEl.textContent = formatFileSize(file.size);
    previewStripEl.hidden = false;
    updateSendButtonState();
    sendBtnEl.focus();
  });

  previewRemoveBtnEl.addEventListener('click', () => {
    clearPendingImage();
    textareaEl.focus();
  });

  textareaEl.addEventListener('input', () => {
    autoResize();
    updateSendButtonState();
  });

  textareaEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!sendBtnEl.disabled) {
        formEl.requestSubmit();
      }
    }
  });

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isBusy) return;

    stickerPicker.close();

    const fileToSend = pendingFile;
    const rawText = textareaEl.value;
    const hasText = rawText.trim().length > 0;

    if (!fileToSend && !hasText) return;

    if (hasText) {
      const check = validateMessageText(rawText);
      if (!check.valid) {
        showToast(check.message, { type: 'error' });
        return;
      }
    }

    setBusy(true, fileToSend ? 'Đang tải ảnh...' : 'Đang gửi...');

    try {
      if (fileToSend) {
        await onSendImage(fileToSend);
        clearPendingImage();
      }
      if (hasText) {
        textareaEl.value = '';
        autoResize();
        await onSendText(rawText.trim());
      }
    } finally {
      setBusy(false);
      textareaEl.focus();
    }
  });

  updateSendButtonState();

  return {
    reset() {
      stickerPicker.close();
      clearPendingImage();
      textareaEl.value = '';
      autoResize();
      updateSendButtonState();
    },
    focus() {
      textareaEl.focus();
    },
  };
}
