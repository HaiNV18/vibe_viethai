import { DEFAULT_AVATAR_URL, updateOwnProfile } from '../services/profile-service.js';
import { uploadAvatarImage } from '../services/storage-service.js';
import {
  ALLOWED_AVATAR_IMAGE_TYPES,
  MAX_AVATAR_IMAGE_BYTES,
  normalizeUsername,
  validateDisplayName,
  validateImageFile,
  validateUsername,
} from '../utils/validation.js';
import { showToast } from './toast.js';

export function createProfileModal({ dialogEl, onProfileSaved, onSignOut }) {
  const formEl = dialogEl.querySelector('#profile-form');
  const displayNameInput = dialogEl.querySelector('#profile-display-name');
  const usernameInput = dialogEl.querySelector('#profile-username');
  const avatarPreviewEl = dialogEl.querySelector('#profile-avatar-preview');
  const avatarInputEl = dialogEl.querySelector('#profile-avatar-input');
  const avatarChooseBtn = dialogEl.querySelector('#profile-avatar-btn');
  const feedbackEl = dialogEl.querySelector('#profile-feedback');
  const saveBtn = dialogEl.querySelector('#profile-save-btn');
  const closeBtn = dialogEl.querySelector('#profile-close-btn');
  const signOutBtn = dialogEl.querySelector('#profile-signout-btn');

  let currentProfile = null;
  let selectedAvatarFile = null;
  let previewObjectUrl = null;

  function setFeedback(message, type = 'error') {
    if (!message) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = '';
      return;
    }
    feedbackEl.hidden = false;
    feedbackEl.className = `alert-banner alert-${type}`;
    feedbackEl.textContent = message;
  }

  function revokePreview() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
  }

  closeBtn?.addEventListener('click', () => dialogEl.close());

  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
    selectedAvatarFile = null;
    avatarInputEl.value = '';
    revokePreview();
    setFeedback('');
  });

  avatarChooseBtn.addEventListener('click', () => {
    avatarInputEl.click();
  });

  avatarInputEl.addEventListener('change', () => {
    const file = avatarInputEl.files?.[0];
    if (!file) return;

    const check = validateImageFile(file, {
      allowedTypes: ALLOWED_AVATAR_IMAGE_TYPES,
      maxBytes: MAX_AVATAR_IMAGE_BYTES,
    });
    if (!check.valid) {
      setFeedback(check.message, 'error');
      avatarInputEl.value = '';
      return;
    }

    setFeedback('');
    revokePreview();
    selectedAvatarFile = file;
    previewObjectUrl = URL.createObjectURL(file);
    avatarPreviewEl.src = previewObjectUrl;
  });

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!currentProfile) return;

    const nameCheck = validateDisplayName(displayNameInput.value);
    if (!nameCheck.valid) {
      setFeedback(nameCheck.message, 'error');
      displayNameInput.focus();
      return;
    }

    const usernameCheck = validateUsername(usernameInput.value);
    if (!usernameCheck.valid) {
      setFeedback(usernameCheck.message, 'error');
      usernameInput.focus();
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Đang lưu...';
    setFeedback('');

    try {
      let avatarPath = currentProfile.avatar_path || null;
      if (selectedAvatarFile) {
        avatarPath = await uploadAvatarImage(currentProfile.id, selectedAvatarFile);
      }

      const updated = await updateOwnProfile(currentProfile.id, {
        displayName: nameCheck.value,
        username: normalizeUsername(usernameCheck.value),
        avatarPath,
      });

      currentProfile = updated;
      onProfileSaved?.(updated);
      showToast('Đã cập nhật hồ sơ thành công.', { type: 'success' });
      dialogEl.close();
    } catch (err) {
      setFeedback(err.message || 'Không thể lưu hồ sơ.', 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Lưu thay đổi';
    }
  });

  signOutBtn?.addEventListener('click', async () => {
    signOutBtn.disabled = true;
    try {
      await onSignOut?.();
    } finally {
      signOutBtn.disabled = false;
    }
  });

  return {
    open(profile, { onboardingNotice = false } = {}) {
      currentProfile = profile;
      selectedAvatarFile = null;
      revokePreview();
      displayNameInput.value = profile?.display_name || '';
      usernameInput.value = profile?.username || '';
      avatarPreviewEl.src = profile?.avatarUrl || DEFAULT_AVATAR_URL;
      setFeedback(
        onboardingNotice
          ? 'Hãy đặt username (3–24 ký tự) để bạn bè có thể tìm thấy và nhắn tin với bạn.'
          : '',
        'info',
      );
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
      if (!profile?.username) {
        usernameInput.focus();
      } else {
        displayNameInput.focus();
      }
    },
  };
}
