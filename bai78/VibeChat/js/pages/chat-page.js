import { getConfigStatus } from '../config/supabase.js';
import { getSession, onAuthStateChange, signOut } from '../services/auth-service.js';
import { DEFAULT_AVATAR_URL, ensureOwnProfile } from '../services/profile-service.js';
import {
  getOrCreateDirectConversation,
  listUserConversations,
  subscribeToMembershipChanges,
} from '../services/conversation-service.js';
import {
  DEFAULT_PAGE_SIZE,
  fetchMessages,
  sendImageMessage,
  sendStickerMessage,
  sendTextMessage,
  subscribeToConversationMessages,
} from '../services/message-service.js';
import { clearSignedUrlCache } from '../services/storage-service.js';
import { initAccessibleValidation, setupDialogLightDismissFallback } from '../utils/dom.js';
import { createChatList } from '../components/chat-list.js';
import { createMessageList } from '../components/message-list.js';
import { createMessageComposer } from '../components/message-composer.js';
import { createUserSearchModal } from '../components/user-search.js';
import { createProfileModal } from '../components/profile-modal.js';
import { createImageLightbox } from '../components/image-lightbox.js';
import { showToast } from '../components/toast.js';

export async function initChatPage() {
  const setupShell = document.getElementById('setup-shell');
  const setupReason = document.getElementById('setup-required-reason');
  const appShell = document.getElementById('app-shell');

  const configStatus = getConfigStatus();
  if (!configStatus.configured) {
    if (setupReason) setupReason.textContent = configStatus.reason;
    if (setupShell) setupShell.hidden = false;
    if (appShell) appShell.hidden = true;
    return;
  }

  // Auth guard: redirect guest users to login.html
  let session;
  try {
    session = await getSession();
  } catch {
    window.location.replace('./login.html');
    return;
  }

  if (!session?.user) {
    window.location.replace('./login.html');
    return;
  }

  if (appShell) appShell.hidden = false;
  setupDialogLightDismissFallback(document);
  initAccessibleValidation(document);

  const state = {
    user: session.user,
    profile: null,
    conversations: [],
    activeConversationId: null,
    unsubscribeMessages: null,
    unsubscribeMemberships: null,
    unsubscribeAuth: null,
  };

  // DOM references
  const sidebarAvatarEl = document.getElementById('current-user-avatar');
  const sidebarNameEl = document.getElementById('current-user-name');
  const sidebarHandleEl = document.getElementById('current-user-handle');
  const profileTriggerBtn = document.getElementById('open-profile-btn');
  const newChatBtn = document.getElementById('new-chat-btn');
  const emptyNewChatBtn = document.getElementById('empty-new-chat-btn');
  const usernameWarningBanner = document.getElementById('username-missing-banner');
  const usernameSetupBtn = document.getElementById('username-setup-btn');

  const chatEmptyPane = document.getElementById('chat-empty-pane');
  const chatActivePane = document.getElementById('chat-active-pane');
  const mobileBackBtn = document.getElementById('mobile-back-btn');
  const peerAvatarEl = document.getElementById('chat-peer-avatar');
  const peerNameEl = document.getElementById('chat-peer-name');
  const peerHandleEl = document.getElementById('chat-peer-handle');
  const realtimeBannerEl = document.getElementById('realtime-status-banner');

  function setMobileView(view) {
    appShell.dataset.mobileView = view;
  }

  function setRealtimeBanner(text) {
    if (!text) {
      realtimeBannerEl.hidden = true;
      realtimeBannerEl.textContent = '';
      return;
    }
    realtimeBannerEl.hidden = false;
    realtimeBannerEl.textContent = text;
  }

  function renderOwnProfile(profile) {
    state.profile = profile;
    sidebarAvatarEl.src = profile?.avatarUrl || DEFAULT_AVATAR_URL;
    sidebarNameEl.textContent = profile?.display_name || 'Thành viên mới';
    sidebarHandleEl.textContent = profile?.username ? `@${profile.username}` : 'Chưa đặt username';
    usernameWarningBanner.hidden = Boolean(profile?.username);
  }

  function cleanupRealtime() {
    if (typeof state.unsubscribeMessages === 'function') {
      state.unsubscribeMessages();
      state.unsubscribeMessages = null;
    }
  }

  function cleanupAllSubscriptions() {
    cleanupRealtime();
    if (typeof state.unsubscribeMemberships === 'function') {
      state.unsubscribeMemberships();
      state.unsubscribeMemberships = null;
    }
    if (typeof state.unsubscribeAuth === 'function') {
      state.unsubscribeAuth();
      state.unsubscribeAuth = null;
    }
  }

  async function handleSignOut() {
    cleanupAllSubscriptions();
    clearSignedUrlCache();
    try {
      await signOut();
    } finally {
      window.location.replace('./login.html');
    }
  }

  // Initialize UI components
  const lightbox = createImageLightbox(document.getElementById('image-lightbox-dialog'));

  const profileModal = createProfileModal({
    dialogEl: document.getElementById('profile-dialog'),
    onProfileSaved: (updated) => {
      renderOwnProfile(updated);
    },
    onSignOut: handleSignOut,
  });

  const chatList = createChatList({
    listEl: document.getElementById('conversation-list'),
    filterInputEl: document.getElementById('conversation-filter-input'),
    onSelectConversation: (conversationId) => {
      openConversation(conversationId);
    },
    onOpenNewChat: () => {
      userSearchModal.open();
    },
  });

  const messageList = createMessageList({
    viewportEl: document.getElementById('message-viewport'),
    onOpenImage: (url, alt) => lightbox.open(url, alt),
    onLoadMore: async () => {
      if (!state.activeConversationId) return;
      const oldest = messageList.getOldestTimestamp();
      if (!oldest) return;
      messageList.setLoadingMore(true);
      try {
        const { messages, hasMore } = await fetchMessages(state.activeConversationId, {
          limit: DEFAULT_PAGE_SIZE,
          beforeCreatedAt: oldest,
        });
        messageList.prependOlderMessages(messages, hasMore);
      } catch (err) {
        messageList.setLoadingMore(false);
        showToast(err.message || 'Không thể tải thêm tin nhắn cũ.', { type: 'error' });
      }
    },
    onRetryMessage: async (failedMsg) => {
      if (!state.activeConversationId) return;
      messageList.removeFailedMessage(failedMsg.id);

      if (failedMsg.message_type === 'text') {
        await handleSendText(failedMsg.content);
      } else if (failedMsg.message_type === 'sticker') {
        await handleSendSticker(failedMsg.sticker_id);
      } else if (failedMsg.message_type === 'image' && failedMsg._file) {
        await handleSendImage(failedMsg._file);
      }
    },
  });

  const composer = createMessageComposer({
    formEl: document.getElementById('composer-form'),
    textareaEl: document.getElementById('composer-input'),
    sendBtnEl: document.getElementById('composer-send-btn'),
    fileInputEl: document.getElementById('composer-image-input'),
    attachBtnEl: document.getElementById('composer-attach-btn'),
    previewStripEl: document.getElementById('image-preview-strip'),
    previewImgEl: document.getElementById('image-preview-thumb'),
    previewNameEl: document.getElementById('image-preview-name'),
    previewSizeEl: document.getElementById('image-preview-size'),
    previewRemoveBtnEl: document.getElementById('image-preview-remove-btn'),
    stickerPanelEl: document.getElementById('sticker-picker-panel'),
    stickerBtnEl: document.getElementById('composer-sticker-btn'),
    onSendText: handleSendText,
    onSendImage: handleSendImage,
    onSendSticker: handleSendSticker,
  });

  const userSearchModal = createUserSearchModal({
    dialogEl: document.getElementById('user-search-dialog'),
    getCurrentUserId: () => state.user.id,
    onSelectUser: async (targetUser) => {
      const conversationId = await getOrCreateDirectConversation(targetUser.id);
      await refreshConversations({ silent: true });
      await openConversation(conversationId);
    },
  });

  function updateConversationPreview(message) {
    const idx = state.conversations.findIndex((c) => c.id === message.conversation_id);
    if (idx === -1) {
      refreshConversations({ silent: true });
      return;
    }

    const updated = {
      ...state.conversations[idx],
      lastMessage: message,
      sortTimestamp: message.created_at,
    };
    const next = [...state.conversations];
    next.splice(idx, 1);
    next.unshift(updated);
    state.conversations = next;
    chatList.setData({
      items: state.conversations,
      activeId: state.activeConversationId,
      userId: state.user.id,
    });
  }

  async function handleSendText(text) {
    const convId = state.activeConversationId;
    if (!convId) return;

    try {
      const saved = await sendTextMessage(convId, text);
      if (state.activeConversationId === convId) {
        messageList.appendMessage(saved);
      }
      updateConversationPreview(saved);
    } catch (err) {
      showToast(err.message || 'Gửi tin nhắn thất bại.', { type: 'error' });
      if (state.activeConversationId === convId) {
        messageList.addFailedMessage({
          id: `failed-${Date.now()}`,
          conversation_id: convId,
          sender_id: state.user.id,
          message_type: 'text',
          content: text,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  async function handleSendImage(file) {
    const convId = state.activeConversationId;
    if (!convId) return;

    try {
      const saved = await sendImageMessage(convId, file);
      if (state.activeConversationId === convId) {
        messageList.appendMessage(saved);
      }
      updateConversationPreview(saved);
    } catch (err) {
      showToast(err.message || 'Gửi ảnh thất bại.', { type: 'error' });
      if (state.activeConversationId === convId) {
        messageList.addFailedMessage({
          id: `failed-img-${Date.now()}`,
          conversation_id: convId,
          sender_id: state.user.id,
          message_type: 'image',
          file_path: null,
          previewUrl: URL.createObjectURL(file),
          _file: file,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  async function handleSendSticker(stickerId) {
    const convId = state.activeConversationId;
    if (!convId) return;

    try {
      const saved = await sendStickerMessage(convId, stickerId);
      if (state.activeConversationId === convId) {
        messageList.appendMessage(saved);
      }
      updateConversationPreview(saved);
    } catch (err) {
      showToast(err.message || 'Gửi sticker thất bại.', { type: 'error' });
      if (state.activeConversationId === convId) {
        messageList.addFailedMessage({
          id: `failed-stk-${Date.now()}`,
          conversation_id: convId,
          sender_id: state.user.id,
          message_type: 'sticker',
          sticker_id: stickerId,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  async function refreshConversations({ silent = false } = {}) {
    if (!silent) {
      chatList.setLoading(true);
    }
    try {
      state.conversations = await listUserConversations(state.user.id);
      chatList.setData({
        items: state.conversations,
        activeId: state.activeConversationId,
        userId: state.user.id,
      });
    } catch (err) {
      if (!silent) {
        chatList.setError(err.message || 'Không thể tải danh sách hội thoại.');
      }
    }
  }

  async function openConversation(conversationId) {
    // Always unsubscribe from previous conversation channel first
    cleanupRealtime();
    setRealtimeBanner('');

    state.activeConversationId = conversationId;
    chatList.setActive(conversationId);

    const conv = state.conversations.find((c) => c.id === conversationId);
    const peerDisplayName = conv?.peer?.display_name || conv?.peer?.username || 'Người dùng';
    peerAvatarEl.src = conv?.peer?.avatarUrl || DEFAULT_AVATAR_URL;
    peerNameEl.textContent = peerDisplayName;
    peerHandleEl.textContent = conv?.peer?.username ? `@${conv.peer.username}` : '';

    chatEmptyPane.hidden = true;
    chatActivePane.hidden = false;
    setMobileView('chat');
    composer.reset();
    messageList.setLoading(true);

    try {
      const { messages, hasMore } = await fetchMessages(conversationId, {
        limit: DEFAULT_PAGE_SIZE,
      });

      // Guard against rapid conversation switching while fetch was in flight
      if (state.activeConversationId !== conversationId) return;

      messageList.setMessages({
        items: messages,
        userId: state.user.id,
        peerDisplayName,
        more: hasMore,
      });

      state.unsubscribeMessages = subscribeToConversationMessages(conversationId, {
        onInsert: (incoming) => {
          if (incoming.conversation_id !== state.activeConversationId) return;
          messageList.appendMessage(incoming);
          updateConversationPreview(incoming);
        },
        onStatusChange: (status) => {
          if (state.activeConversationId !== conversationId) return;
          if (status === 'SUBSCRIBED') {
            setRealtimeBanner('');
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setRealtimeBanner('Kết nối realtime bị gián đoạn. Đang thử kết nối lại...');
          } else if (status === 'CLOSED') {
            setRealtimeBanner('');
          }
        },
      });

      composer.focus();
    } catch (err) {
      if (state.activeConversationId !== conversationId) return;
      messageList.setError(err.message || 'Không thể tải tin nhắn.');
    }
  }

  // Event bindings
  newChatBtn?.addEventListener('click', () => userSearchModal.open());
  emptyNewChatBtn?.addEventListener('click', () => userSearchModal.open());

  profileTriggerBtn?.addEventListener('click', () => {
    if (state.profile) {
      profileModal.open(state.profile);
    }
  });

  usernameSetupBtn?.addEventListener('click', () => {
    if (state.profile) {
      profileModal.open(state.profile, { onboardingNotice: true });
    }
  });

  mobileBackBtn?.addEventListener('click', () => {
    setMobileView('list');
  });

  window.addEventListener('offline', () => {
    setRealtimeBanner('Bạn đang ngoại tuyến. Tin nhắn realtime sẽ tự nối lại khi có mạng.');
  });

  window.addEventListener('online', () => {
    setRealtimeBanner('');
    if (state.activeConversationId) {
      openConversation(state.activeConversationId);
    }
  });

  window.addEventListener('pagehide', cleanupAllSubscriptions);
  window.addEventListener('beforeunload', cleanupAllSubscriptions);

  // Watch auth changes (e.g. sign out in another tab)
  state.unsubscribeAuth = onAuthStateChange((event, nextSession) => {
    if (event === 'SIGNED_OUT' || !nextSession) {
      cleanupAllSubscriptions();
      window.location.replace('./login.html');
    }
  });

  // Load initial profile & conversations
  try {
    const profile = await ensureOwnProfile(state.user);
    renderOwnProfile(profile);
  } catch (err) {
    showToast(err.message || 'Không thể tải hồ sơ cá nhân.', { type: 'error' });
  }

  await refreshConversations();

  // Listen for new 1-1 conversations initiated by another user
  state.unsubscribeMemberships = subscribeToMembershipChanges(state.user.id, () => {
    refreshConversations({ silent: true });
  });
}
