# VibeChat — Architecture

## 1. High-level architecture

Browser
- UI pages/components
- Supabase client (publishable/anon key)
- Auth session
- Database queries protected by RLS
- Realtime subscriptions
- Storage uploads

Supabase
- Auth: identity and sessions
- Postgres: profiles, conversations, members, messages
- Realtime: broadcast database changes to authorized clients
- Storage: chat image objects

## 2. Suggested project structure

```text
/
├── index.html
├── login.html                 # hoặc route/view tương đương
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   └── components.css
├── js/
│   ├── config/
│   │   └── supabase.js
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
│   │   └── sticker-picker.js
│   ├── pages/
│   │   ├── auth-page.js
│   │   └── chat-page.js
│   ├── utils/
│   │   ├── format-date.js
│   │   └── validation.js
│   └── app.js
├── assets/
│   ├── avatars/
│   └── stickers/
├── docs/
├── .env.example
└── README.md
```

Agent có thể điều chỉnh cấu trúc nếu project hiện tại đã có convention tốt hơn, nhưng phải giữ ranh giới giữa UI và data services.

## 3. Data flow

### Sign up
1. Browser gọi Supabase Auth signUp.
2. Auth tạo user.
3. Profile được tạo bằng trigger an toàn ở database hoặc bước upsert có policy phù hợp.
4. UI chuyển đến chat hoặc yêu cầu xác minh email tùy cấu hình Auth.

### Send text
1. User nhập nội dung.
2. Client kiểm tra không rỗng và giới hạn độ dài.
3. Client insert message vào `messages`.
4. RLS xác nhận user là thành viên conversation.
5. Realtime phát thay đổi tới client được phép.
6. UI thêm message; tránh render duplicate nếu insert response và realtime event cùng đến.

### Send image
1. User chọn ảnh.
2. Client kiểm tra loại file và kích thước.
3. Upload vào bucket private `chat-attachments`.
4. Insert message với `message_type = image` và `file_path`.
5. Khi hiển thị, lấy signed URL có thời hạn hoặc dùng cơ chế truy cập phù hợp.
6. Không lưu binary/base64 trong Postgres.

### Send sticker
1. Sticker picker hiển thị danh sách asset local có metadata.
2. User chọn sticker.
3. Insert message `message_type = sticker`, `sticker_id`.
4. UI map `sticker_id` sang asset được phép hiển thị.

## 4. Security boundaries
- Browser chỉ chứa publishable/anon key.
- RLS là lớp bảo vệ dữ liệu chính.
- Storage bucket nên private trong MVP.
- Signed URL có thời hạn cho ảnh riêng tư.
- Không cho client tự khai sender_id của người khác; sender phải khớp `auth.uid()`.
- Không tin `conversation_id` do client gửi nếu user không phải thành viên.
