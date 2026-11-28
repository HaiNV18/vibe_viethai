# VibeChat — Database Schema & RLS

> Đây là schema MVP tham khảo. Hãy đọc kỹ và kiểm thử policy trong Supabase trước khi dùng với dữ liệu thật.

## 1. Tables

### profiles
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, references auth.users(id), on delete cascade |
| username | text | unique, lowercase, 3–24 ký tự |
| display_name | text | tên hiển thị |
| avatar_path | text | storage path, nullable |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

### conversations
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| type | text | MVP chỉ dùng `direct` |
| direct_key | text | unique key cho cặp user, nullable nếu không dùng |
| created_at | timestamptz | default now() |

### conversation_members
| Column | Type | Notes |
|---|---|---|
| conversation_id | uuid | FK conversations(id) |
| user_id | uuid | FK profiles(id) |
| joined_at | timestamptz | default now() |
Primary key: `(conversation_id, user_id)`.

### messages
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| conversation_id | uuid | FK conversations(id) |
| sender_id | uuid | FK profiles(id) |
| message_type | text | `text`, `image`, `sticker` |
| content | text | text body, nullable với image/sticker |
| file_path | text | storage path, nullable |
| sticker_id | text | identifier trong sticker catalog |
| created_at | timestamptz | default now() |

## 2. Suggested SQL

```sql
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'New user',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (
    username is null or username ~ '^[a-z0-9_]{3,24}$'
  )
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'direct' check (type in ('direct')),
  direct_key text unique,
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  message_type text not null check (message_type in ('text', 'image', 'sticker')),
  content text,
  file_path text,
  sticker_id text,
  created_at timestamptz not null default now(),
  constraint message_payload_valid check (
    (message_type = 'text' and content is not null and length(trim(content)) > 0
      and file_path is null and sticker_id is null)
    or
    (message_type = 'image' and file_path is not null
      and content is null and sticker_id is null)
    or
    (message_type = 'sticker' and sticker_id is not null
      and content is null and file_path is null)
  )
);

create index messages_conversation_created_idx
  on public.messages (conversation_id, created_at desc);

create index conversation_members_user_idx
  on public.conversation_members (user_id);
```

## 3. Direct conversation key
Để bảo đảm một cặp user chỉ có một direct conversation, tạo key từ hai UUID đã sắp xếp theo thứ tự từ điển, ví dụ:

`least(user_a, user_b)::text || ':' || greatest(user_a, user_b)::text`

Không tin `direct_key` do client tự gửi. Tốt nhất tạo RPC function `get_or_create_direct_conversation(other_user_id)` với `security definer`, kiểm tra `auth.uid()`, xác thực hai user khác nhau, tự tính key và thêm hai thành viên trong transaction. Review kỹ quyền EXECUTE và search_path của function.

## 4. RLS requirements
Bật RLS trên cả bốn bảng.

### profiles
- Authenticated user có thể đọc các trường hồ sơ công khai cần thiết để tìm người dùng.
- User chỉ được insert/update profile có `id = auth.uid()`.
- Không cho phép user sửa `id` của chính mình.
- Không expose email trong bảng profiles.

### conversations
- SELECT chỉ khi tồn tại row trong `conversation_members` với `user_id = auth.uid()`.
- INSERT/UPDATE/DELETE chỉ thông qua RPC an toàn hoặc policy giới hạn chặt chẽ.

### conversation_members
- SELECT chỉ khi requester là thành viên của cùng conversation.
- Không cho client tự thêm mình vào conversation bất kỳ.
- Việc thêm thành viên nên thực hiện qua RPC được kiểm tra.

### messages
- SELECT chỉ khi requester là thành viên conversation.
- INSERT chỉ khi `sender_id = auth.uid()` và requester là thành viên conversation.
- UPDATE/DELETE tắt trong MVP, trừ khi có yêu cầu rõ ràng.

## 5. Important implementation note
RLS policy có thể tạo vòng lặp nếu policy của `conversation_members` truy vấn lại chính bảng đó. Hãy dùng policy/RPC được thiết kế cẩn thận, kiểm thử bằng hai tài khoản khác nhau và không vô hiệu hóa RLS để né lỗi.

## 6. Storage
Tạo bucket `chat-attachments` ở chế độ private.
- Path gợi ý: `{conversation_id}/{random_uuid}.{ext}`.
- Upload chỉ khi user là thành viên conversation tương ứng.
- SELECT/download chỉ khi user là thành viên conversation.
- Chỉ cho phép image MIME types cần thiết.
- Giới hạn kích thước file theo cấu hình bucket và validate ở client.
- Tạo signed URL có thời hạn khi render ảnh.

Sticker assets có thể nằm trong `assets/stickers/` của ứng dụng nếu là bộ sticker tĩnh có giấy phép phù hợp. Không cần upload sticker vào bucket người dùng.
