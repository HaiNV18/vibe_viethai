/**
 * Mẫu cấu hình runtime cho trình duyệt (khi không dùng scripts/dev-server.mjs hoặc npm run build).
 *
 * Cách dùng thủ công (nếu chạy bằng Live Server / python http.server):
 * 1. Sao chép file này thành `js/config/runtime-config.js` (file này đã có trong .gitignore).
 * 2. Điền SUPABASE_URL và SUPABASE_ANON_KEY thật của project Supabase.
 *
 * CẢNH BÁO: TUYỆT ĐỐI KHÔNG đặt `service_role` key vào file này!
 */
window.__VIBECHAT_CONFIG__ = {
  supabaseUrl: 'https://your-project-ref.supabase.co',
  supabaseAnonKey: 'your-supabase-anon-or-publishable-key',
};
