# VibeChat — Implementation Plan

Tài liệu kế hoạch triển khai chi tiết cho **VibeChat** theo kiến trúc vanilla HTML/CSS/JavaScript ES Modules + Supabase (Auth, PostgreSQL + RLS, Realtime, Storage).

---

## Thứ tự ưu tiên
- **P0**: Auth, profiles, direct conversations, text messages, RLS.
- **P1**: Realtime subscriptions, private image sharing (signed URLs), trusted local sticker catalog.
- **P2**: Responsive desktop/mobile UX, accessibility, verification scripts, deployment guide.

---

## Danh sách Milestone & Tasks

### Milestone 0 — Khởi tạo cấu trúc & cấu hình dự án
- **M0.1**: Kiểm tra cấu trúc hiện tại, giữ nguyên `README.md`, `AGENTS.md`, `docs/`.
- **M0.2**: Tạo `.env.example`, `.gitignore`, `js/config/env.example.js`, `package.json`.
- **M0.3**: Tạo script chạy local (`scripts/dev-server.mjs`), build runtime config cho Vercel/Cloudflare Pages (`scripts/generate-config.mjs`) và kiểm tra tĩnh (`scripts/check-project.mjs`).
- **Tiêu chí kiểm thử**:
  - Không có credentials hay `service_role` key trong repo.
  - `npm run dev` khởi động local server không cần framework hay bundler.

### Milestone 1 — Supabase Schema, RLS, RPC & Storage Policies
- **M1.1**: Viết `supabase/migrations/001_initial_schema.sql` gồm 4 bảng (`profiles`, `conversations`, `conversation_members`, `messages`), constraints và indexes.
- **M1.2**: Tạo helper `is_conversation_member(uuid)` (`SECURITY DEFINER`, `search_path = public`) để tránh đệ quy RLS.
- **M1.3**: Tạo RPC `get_or_create_direct_conversation(other_user_id uuid)` đảm bảo không trùng direct conversation cho cùng một cặp user.
- **M1.4**: Tạo trigger tự tạo `profiles` khi đăng ký và trigger cập nhật `updated_at`.
- **M1.5**: Bật RLS trên tất cả bảng, thiết lập đầy đủ policies, bật Realtime cho `messages` và `conversation_members`.
- **M1.6**: Tạo private Storage buckets (`chat-attachments`, `avatars`) kèm giới hạn dung lượng, MIME types và member-only policies.
- **Tiêu chí kiểm thử**:
  - SQL chạy không lỗi trong Supabase SQL Editor.
  - User C không đọc được conversation, message hay ảnh của A & B.
  - Không thể insert message với `sender_id` khác `auth.uid()`.

### Milestone 2 — Assets, Design System & Responsive Layout
- **M2.1**: Tạo bộ 8 sticker SVG gốc (`assets/stickers/*.svg`) và avatar mặc định (`assets/avatars/default-avatar.svg`).
- **M2.2**: Xây dựng hệ thống CSS tách biệt: `reset.css`, `variables.css` (dark/light via `color-scheme` & `light-dark()` + fallback), `layout.css` (desktop 2 cột + mobile 2 màn hình), `components.css`.
- **M2.3**: Đảm bảo accessibility: focus ring rõ ràng, `:user-invalid` validation styling, `<dialog>` modal scroll containment, keyboard support.
- **Tiêu chí kiểm thử**:
  - Giao diện rõ ràng trên desktop (>= 768px) và mobile (< 768px).
  - Không vỡ layout khi hiển thị text dài, ảnh nhiều tỷ lệ hoặc sticker.

### Milestone 3 — Cấu hình Supabase, Services & Utilities
- **M3.1**: `js/config/supabase.js` (khởi tạo client từ runtime config, xử lý trạng thái chưa cấu hình trung thực), `js/config/stickers.js` (catalog sticker tin cậy).
- **M3.2**: `js/utils/dom.js` (render an toàn bằng `textContent`, fallback `closedby`, đồng bộ ARIA `:user-invalid`), `js/utils/format-date.js`, `js/utils/validation.js`.
- **M3.3**: `js/services/auth-service.js` & `js/services/profile-service.js`.
- **M3.4**: `js/services/conversation-service.js`, `js/services/message-service.js`, `js/services/storage-service.js`.
- **Tiêu chí kiểm thử**:
  - Tách biệt hoàn toàn data services khỏi UI components.
  - Validate MIME type (JPEG/PNG/WebP/GIF) và dung lượng (<= 5MB) ở client.
  - Nếu upload ảnh thành công nhưng insert message lỗi, tự động xóa file mồ côi.

### Milestone 4 — Auth Page & Chat Components
- **M4.1**: `login.html` + `js/pages/auth-page.js`: Đăng nhập, đăng ký, bật/tắt hiển thị mật khẩu, xử lý yêu cầu xác minh email, trạng thái loading/error/success, tự chuyển vào chat khi đã có session.
- **M4.2**: `index.html` + `js/pages/chat-page.js`: Auth guard chuyển hướng về `login.html` nếu chưa đăng nhập, kiểm tra hoàn thiện profile, quản lý Realtime channel (unsubscribe khi đổi cuộc trò chuyện hoặc rời trang).
- **M4.3**: Components: `chat-list.js`, `message-list.js` (dedupe, retry khi gửi lỗi, grouped timestamps), `message-composer.js` (text, preview ảnh, chọn sticker), `sticker-picker.js`, `user-search.js`, `profile-modal.js`, `image-lightbox.js`, `toast.js`.
- **Tiêu chí kiểm thử**:
  - Không render HTML từ nội dung tin nhắn (`textContent` 100%).
  - Chỉ map `sticker_id` hợp lệ từ catalog nội bộ.
  - Không hiển thị email người khác trong kết quả tìm kiếm.
  - Realtime không bị trùng tin nhắn và không nhận sự kiện từ channel cũ.

### Milestone 5 — Kiểm thử, Review Bảo mật & Tài liệu Deploy
- **M5.1**: Chạy `npm run check` kiểm tra cú pháp toàn bộ ES modules, kiểm tra bảo mật tĩnh (`service_role`, `innerHTML`, sticker integrity, SQL RLS).
- **M5.2**: Smoke-test giao diện desktop & mobile trên trình duyệt cục bộ.
- **M5.3**: Cập nhật `README.md` với hướng dẫn tạo Supabase project, chạy SQL, cấu hình `.env`, chạy local, deploy Vercel/Cloudflare Pages và danh sách kiểm thử thủ công.

---

## Thông tin người dùng cần cấu hình thủ công
1. Tạo Supabase project trên [supabase.com](https://supabase.com).
2. Chạy file `supabase/migrations/001_initial_schema.sql` trong **Supabase SQL Editor**.
3. Lấy **Project URL** (`SUPABASE_URL`) và **Publishable / Anon Key** (`SUPABASE_ANON_KEY`) tại *Project Settings → API*.
4. Sao chép `.env.example` thành `.env` và điền 2 giá trị trên (hoặc cấu hình biến môi trường khi deploy Vercel / Cloudflare Pages).
5. Kiểm tra *Authentication → Providers → Email* (tùy chọn bật/tắt Confirm Email khi test nhanh bằng 2 tài khoản).
