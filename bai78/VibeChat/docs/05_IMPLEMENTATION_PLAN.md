# VibeChat — Implementation Plan (3-hour MVP)

## Milestone 0 — Project inspection (10 minutes)
- Inspect current files and runtime.
- Confirm plain HTML/CSS/JS setup.
- Create folder structure.
- Create `.env.example`.
- Do not invent Supabase credentials.

## Milestone 1 — Supabase setup and schema (20 minutes)
- Provide SQL migration/schema file.
- Explain how to create Supabase project.
- Create tables, indexes, RLS and Storage bucket policies.
- Add profiles creation flow.
- Test with two accounts.

## Milestone 2 — Authentication and profile (25 minutes)
- Sign up, sign in, sign out.
- Restore session on refresh.
- Create/edit profile.
- Protect chat view from unauthenticated users.

## Milestone 3 — Chat UI and direct conversations (20 minutes)
- Responsive sidebar and chat panel.
- Search users by username.
- Open or create direct conversation.
- Show conversation list.

## Milestone 4 — Text messaging and realtime (35 minutes)
- Load recent messages with pagination-ready query.
- Send text messages.
- Subscribe to inserts for current conversation.
- Prevent duplicate rendering.
- Unsubscribe old channel when switching chats.

## Milestone 5 — Image sharing (20 minutes)
- Select image, validate type/size, preview.
- Upload to private Storage bucket.
- Insert image message.
- Render signed URL.
- Handle upload failure and cleanup orphaned file if message insert fails.

## Milestone 6 — Sticker picker (15 minutes)
- Add a small local sticker catalog.
- Show picker panel.
- Send sticker message using `sticker_id`.
- Render sticker from trusted local catalog.

## Milestone 7 — QA and deployment (15 minutes)
- Test with two separate accounts/browser sessions.
- Test unauthorized access and RLS.
- Test mobile layout.
- Configure deployment environment variables.
- Deploy and smoke-test.

## 3-hour teaching strategy
Để vừa thời lượng:
- Chuẩn bị trước Supabase project hoặc SQL script.
- Chuẩn bị sẵn 6–12 sticker assets có quyền sử dụng.
- Giới hạn chat 1-1.
- Không làm group chat, online status, read receipts, voice/video.
- Chia học viên thành nhóm; một nhóm xử lý UI, nhóm khác kiểm thử data flow nếu lớp đông.

## Release gate
Không tuyên bố MVP hoàn thành nếu:
- Realtime chỉ hoạt động trên cùng một tab giả lập.
- RLS bị tắt.
- Ảnh được lưu dưới dạng base64 trong database.
- Một user có thể đọc cuộc trò chuyện của user khác.
- Refresh làm mất lịch sử chat.
