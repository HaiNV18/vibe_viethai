import { getSupabaseClient } from '../config/supabase.js';

function mapAuthError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu không đúng.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác minh. Hãy kiểm tra hộp thư của bạn.';
  }
  if (msg.includes('user already registered')) {
    return 'Email này đã được đăng ký tài khoản.';
  }
  if (msg.includes('password should be at least')) {
    return 'Mật khẩu quá ngắn. Vui lòng nhập ít nhất 6 ký tự.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.';
  }
  return error?.message || 'Đã xảy ra lỗi xác thực. Vui lòng thử lại.';
}

export async function getSession() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(mapAuthError(error));
  }
  return data.session;
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user || null;
}

export async function signUp({ email, password, displayName, username }) {
  const supabase = getSupabaseClient();
  const metadata = {};
  if (displayName) metadata.display_name = displayName;
  if (username) metadata.username = username;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });

  if (error) {
    throw new Error(mapAuthError(error));
  }

  return {
    user: data.user,
    session: data.session,
    needsEmailVerification: Boolean(data.user && !data.session),
  };
}

export async function signIn({ email, password }) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error));
  }

  return {
    user: data.user,
    session: data.session,
  };
}

export async function signOut() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(mapAuthError(error));
  }
}

export function onAuthStateChange(callback) {
  const supabase = getSupabaseClient();
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return () => {
    subscription.unsubscribe();
  };
}
