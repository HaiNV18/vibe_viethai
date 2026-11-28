import { getConfigStatus } from '../config/supabase.js';
import { getSession, signIn, signUp } from '../services/auth-service.js';
import { initAccessibleValidation } from '../utils/dom.js';
import {
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '../utils/validation.js';

function bindPasswordToggle(buttonEl, inputEl) {
  buttonEl?.addEventListener('click', () => {
    const isHidden = inputEl.type === 'password';
    inputEl.type = isHidden ? 'text' : 'password';
    buttonEl.textContent = isHidden ? 'Ẩn' : 'Hiện';
    buttonEl.setAttribute('aria-pressed', String(isHidden));
    buttonEl.setAttribute('aria-label', isHidden ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  });
}

export async function initAuthPage() {
  const setupBanner = document.getElementById('setup-required-card');
  const setupReason = document.getElementById('setup-required-reason');
  const authCard = document.getElementById('auth-card');

  const configStatus = getConfigStatus();
  if (!configStatus.configured) {
    if (setupReason) setupReason.textContent = configStatus.reason;
    if (setupBanner) setupBanner.hidden = false;
    if (authCard) authCard.hidden = true;
    return;
  }

  // Redirect authenticated users directly to chat
  try {
    const existingSession = await getSession();
    if (existingSession?.user) {
      window.location.replace('./index.html');
      return;
    }
  } catch {
    // Allow staying on login page if session check fails
  }

  if (authCard) authCard.hidden = false;
  initAccessibleValidation(authCard);

  const tabSignIn = document.getElementById('tab-signin');
  const tabSignUp = document.getElementById('tab-signup');
  const signInForm = document.getElementById('signin-form');
  const signUpForm = document.getElementById('signup-form');
  const feedbackEl = document.getElementById('auth-feedback');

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

  function switchTab(mode) {
    const isSignIn = mode === 'signin';
    tabSignIn.setAttribute('aria-selected', String(isSignIn));
    tabSignUp.setAttribute('aria-selected', String(!isSignIn));
    signInForm.hidden = !isSignIn;
    signUpForm.hidden = isSignIn;
    setFeedback('');

    const targetInput = isSignIn
      ? document.getElementById('signin-email')
      : document.getElementById('signup-display-name');
    targetInput?.focus();
  }

  tabSignIn.addEventListener('click', () => switchTab('signin'));
  tabSignUp.addEventListener('click', () => switchTab('signup'));

  bindPasswordToggle(
    document.getElementById('signin-toggle-pw'),
    document.getElementById('signin-password'),
  );
  bindPasswordToggle(
    document.getElementById('signup-toggle-pw'),
    document.getElementById('signup-password'),
  );

  // Sign In submission
  signInForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setFeedback('');

    const emailInput = document.getElementById('signin-email');
    const passwordInput = document.getElementById('signin-password');
    const submitBtn = document.getElementById('signin-submit');

    const emailCheck = validateEmail(emailInput.value);
    if (!emailCheck.valid) {
      setFeedback(emailCheck.message, 'error');
      emailInput.focus();
      return;
    }

    const pwCheck = validatePassword(passwordInput.value);
    if (!pwCheck.valid) {
      setFeedback(pwCheck.message, 'error');
      passwordInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang đăng nhập...';

    try {
      await signIn({
        email: emailCheck.value,
        password: pwCheck.value,
      });
      window.location.replace('./index.html');
    } catch (err) {
      setFeedback(err.message || 'Đăng nhập thất bại.', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Đăng nhập';
    }
  });

  // Sign Up submission
  signUpForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setFeedback('');

    const nameInput = document.getElementById('signup-display-name');
    const emailInput = document.getElementById('signup-email');
    const passwordInput = document.getElementById('signup-password');
    const submitBtn = document.getElementById('signup-submit');

    const nameCheck = validateDisplayName(nameInput.value);
    if (!nameCheck.valid) {
      setFeedback(nameCheck.message, 'error');
      nameInput.focus();
      return;
    }

    const emailCheck = validateEmail(emailInput.value);
    if (!emailCheck.valid) {
      setFeedback(emailCheck.message, 'error');
      emailInput.focus();
      return;
    }

    const pwCheck = validatePassword(passwordInput.value);
    if (!pwCheck.valid) {
      setFeedback(pwCheck.message, 'error');
      passwordInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang tạo tài khoản...';

    try {
      const result = await signUp({
        email: emailCheck.value,
        password: pwCheck.value,
        displayName: nameCheck.value,
      });

      if (result.needsEmailVerification) {
        setFeedback(
          'Đăng ký thành công! Vui lòng kiểm tra hộp thư email để xác minh tài khoản trước khi đăng nhập.',
          'success',
        );
        signUpForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = 'Tạo tài khoản';
        return;
      }

      window.location.replace('./index.html');
    } catch (err) {
      setFeedback(err.message || 'Đăng ký thất bại.', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Tạo tài khoản';
    }
  });
}
