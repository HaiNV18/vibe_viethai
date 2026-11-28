import { initAuthPage } from './pages/auth-page.js';
import { initChatPage } from './pages/chat-page.js';

const page = document.body?.dataset?.page;

if (page === 'auth') {
  initAuthPage();
} else if (page === 'chat') {
  initChatPage();
}
