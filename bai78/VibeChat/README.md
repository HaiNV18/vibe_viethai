# VibeChat — Vanilla HTML/CSS/JS + Supabase 1-1 Messenger

Ứng dụng nhắn tin web **VibeChat** được xây dựng bằng vanilla HTML, CSS, JavaScript (ES Modules) kết hợp **Supabase** (Auth, PostgreSQL + RLS, Realtime, Private Storage).

## Tính năng MVP đã triển khai
1. **Xác thực**: Đăng ký, đăng nhập, đăng xuất, giữ phiên khi tải lại trang, bảo vệ trang chat trước người dùng chưa đăng nhập (`login.html` / `index.html`).
2. **Hồ sơ cá nhân**: Tự động tạo profile bằng trigger DB; cập nhật tên hiển thị, `username` duy nhất (`a-z`, `0-9`, `_`) và ảnh đại diện (private bucket `avatars`).
3. **Tìm kiếm người dùng**: Tìm theo `username`, chỉ trả về thông tin công khai (`id`, `username`, `display_name`, `avatar_path`), không lộ email.
4. **Cuộc trò chuyện 1-1**: Tạo hoặc mở lại hội thoại qua RPC `get_or_create_direct_conversation` (`SECURITY DEFINER`), không tạo cuộc trò chuyện trùng.
5. **Tin nhắn văn bản realtime**: Phân trang tải tin nhắn cũ, gửi/nhận realtime qua Supabase Realtime, chống render trùng, tự hủy đăng ký (unsubscribe) channel cũ khi đổi cuộc trò chuyện hoặc rời trang, có nút thử lại khi gửi lỗi.
6. **Chia sẻ ảnh riêng tư**: Kiểm tra MIME type (`JPG/PNG/WebP/GIF`) và dung lượng (<= 5 MB), xem trước ảnh, upload vào private bucket `chat-attachments`, hiển thị qua signed URL có thời hạn + lightbox xem ảnh lớn, tự dọn file mồ côi nếu lưu message thất bại.
7. **Sticker nội bộ**: 8 sticker SVG gốc tại `assets/stickers/`, lưu `sticker_id` và chỉ render ID có trong catalog tin cậy.
8. **Responsive & Accessibility**: Desktop 2 cột (sidebar + chat chính), mobile 2 màn hình có nút Back, hỗ trợ dark/light theme theo hệ thống, `<dialog>` chuẩn accessibility, không render HTML từ nội dung tin nhắn (`textContent` 100%).

## Cấu trúc dự án

```text
/
├── index.html                           # Giao diện chat chính (bảo vệ bởi auth guard)
├── login.html                           # Trang đăng nhập / đăng ký
├── .env.example                         # Mẫu biến môi trường (không chứa key thật)
├── package.json                         # Scripts: dev, build, check (0 dependencies)
├── IMPLEMENTATION_PLAN.md               # Kế hoạch triển khai theo từng milestone
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql       # Schema, indexes, triggers, RPC, RLS, Realtime, Storage policies
├── scripts/
│   ├── dev-server.mjs                   # Static dev server cục bộ đọc .env tự động
│   ├── generate-config.mjs              # Tạo js/config/runtime-config.js khi deploy
│   └── check-project.mjs                # Kiểm tra cú pháp JS, bảo mật tĩnh, assets & SQL RLS
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   └── components.css
├── js/
│   ├── config/
│   │   ├── env.example.js
│   │   ├── supabase.js
│   │   └── stickers.js
│   ├── services/
│   │   ├── auth-service.js
│   │   ├── profile-service.js
│   │   ├── conversation-service.js
│   │   ├── message-service.js
│   │   └── storage-service.js
│   ├── components/
│   │   ├── chat-list.js
│   │   ├── message-list.js
│   │   ├── message-composer.js
│   │   ├── sticker-picker.js
│   │   ├── user-search.js
│   │   ├── profile-modal.js
│   │   ├── image-lightbox.js
│   │   └── toast.js
│   ├── pages/
│   │   ├── auth-page.js
│   │   └── chat-page.js
│   ├── utils/
│   │   ├── dom.js
│   │   ├── format-date.js
│   │   └── validation.js
│   └── app.js
├── assets/
│   ├── avatars/default-avatar.svg
│   └── stickers/*.svg                   # 8 sticker SVG gốc
└── docs/                                # Tài liệu yêu cầu, kiến trúc, RLS và checklist kiểm thử
```

---

## Hướng dẫn thiết lập Supabase

### Bước 1: Tạo Supabase Project
1. Truy cập [supabase.com](https://supabase.com) và tạo một project mới.
2. Vào **Project Settings → API**, lấy:
   - **Project URL** (`SUPABASE_URL`)
   - **Publishable / Anon Key** (`SUPABASE_ANON_KEY`)
   > **Quan trọng**: Tuyệt đối không sử dụng `service_role` key trong frontend.

### Bước 2: Chạy SQL Migration (Schema + RLS + RPC + Storage)
1. Mở **SQL Editor** trong Supabase Dashboard.
2. Sao chép toàn bộ nội dung file [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) và nhấn **Run**.
3. Script sẽ tự động:
   - Tạo 4 bảng `profiles`, `conversations`, `conversation_members`, `messages` cùng constraints và indexes.
   - Tạo trigger `on_auth_user_created` tự khởi tạo profile khi đăng ký.
   - Tạo helper `is_conversation_member(uuid)` (tránh lỗi đệ quy RLS) và RPC `get_or_create_direct_conversation(other_user_id)`.
   - Bật **Row Level Security (RLS)** trên cả 4 bảng kèm policies chặt chẽ.
   - Thêm bảng `messages` và `conversation_members` vào publication `supabase_realtime`.
   - Tạo 2 private bucket `chat-attachments` (5 MB) và `avatars` (2 MB) kèm Storage RLS policies.

### Bước 3: (Tùy chọn khi test nhanh) Cấu hình Email Auth
- Vào **Authentication → Providers → Email**.
- Nếu muốn test nhanh bằng 2 tài khoản mà không cần mở hộp thư xác minh, bạn có thể tạm tắt **Confirm email** trong môi trường học tập/dev. Khi bật **Confirm email**, ứng dụng đã hiển thị thông báo hướng dẫn người dùng xác minh email.

---

## Chạy ứng dụng tại máy (Local)

Yêu cầu: **Node.js >= 18**.

1. Tạo file `.env` từ mẫu:
   ```bash
   cp .env.example .env
   ```
   Điền `SUPABASE_URL` và `SUPABASE_ANON_KEY` thật vào `.env`.

2. Chạy kiểm tra tĩnh:
   ```bash
   npm run check
   ```

3. Khởi động dev server cục bộ:
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://127.0.0.1:5173`.

> **Lưu ý nếu dùng Live Server / static server khác**: Sao chép `js/config/env.example.js` thành `js/config/runtime-config.js` (hoặc chạy `npm run build` sau khi tạo `.env`). File `runtime-config.js` đã nằm trong `.gitignore`.

---

## Deploy lên Vercel hoặc Cloudflare Pages

Ứng dụng là static HTML/CSS/JS thuần, chỉ cần chạy script sinh cấu hình runtime từ biến môi trường khi build:

- **Build command**: `npm run build`
- **Output directory**: `.` (thư mục gốc repo)
- **Environment variables** cần cấu hình trên dashboard:
  - `SUPABASE_URL` = Project URL của bạn
  - `SUPABASE_ANON_KEY` = Publishable / Anon key của bạn

> Không bao giờ đưa `.env` hoặc `js/config/runtime-config.js` lên Git.

---

## Kiểm thử thủ công
Thực hiện đầy đủ kịch bản 2 tài khoản (User A & User B trên 2 phiên trình duyệt độc lập, thêm User C để kiểm thử RLS) theo tài liệu [`docs/06_TEST_CHECKLIST.md`](./docs/06_TEST_CHECKLIST.md).

## Giới hạn đã biết (MVP)
- Chỉ hỗ trợ chat 1-1 (`direct`); chưa có group chat, voice/video call, push notification, read receipts, sửa/xóa tin nhắn, reactions hoặc trạng thái online realtime.
- Signed URL của ảnh có thời hạn 1 giờ (được cache phía client 55 phút và tự cấp mới khi tải lại).
- Cần kết nối Internet để tải `@supabase/supabase-js` ESM từ jsDelivr và kết nối tới Supabase project của bạn.
