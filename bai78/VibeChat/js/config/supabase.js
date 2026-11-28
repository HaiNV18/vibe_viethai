import { createClient } from '@supabase/supabase-js';

let clientInstance = null;

function readRuntimeConfig() {
  const cfg = globalThis.__VIBECHAT_CONFIG__ || {};
  return {
    supabaseUrl: typeof cfg.supabaseUrl === 'string' ? cfg.supabaseUrl.trim() : '',
    supabaseAnonKey: typeof cfg.supabaseAnonKey === 'string' ? cfg.supabaseAnonKey.trim() : '',
  };
}

export function getConfigStatus() {
  const { supabaseUrl, supabaseAnonKey } = readRuntimeConfig();

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      configured: false,
      reason: 'Chưa tìm thấy SUPABASE_URL hoặc SUPABASE_ANON_KEY.',
    };
  }

  if (
    supabaseUrl.includes('your-project-ref') ||
    supabaseAnonKey.includes('your-supabase-anon')
  ) {
    return {
      configured: false,
      reason: 'Cấu hình đang chứa giá trị mẫu từ .env.example. Hãy điền thông tin Supabase thật.',
    };
  }

  if (!/^https:\/\/[a-z0-9-]+\.[a-z0-9.-]+/i.test(supabaseUrl)) {
    return {
      configured: false,
      reason: 'SUPABASE_URL không đúng định dạng HTTPS hợp lệ.',
    };
  }

  return { configured: true, reason: null };
}

export function isSupabaseConfigured() {
  return getConfigStatus().configured;
}

export function getSupabaseClient() {
  if (clientInstance) return clientInstance;

  const status = getConfigStatus();
  if (!status.configured) {
    throw new Error(status.reason || 'Supabase chưa được cấu hình.');
  }

  const { supabaseUrl, supabaseAnonKey } = readRuntimeConfig();
  clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return clientInstance;
}
