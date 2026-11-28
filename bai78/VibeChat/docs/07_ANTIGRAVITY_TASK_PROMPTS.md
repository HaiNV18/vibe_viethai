# VibeChat — Antigravity Task Prompts

Dùng lần lượt từng prompt. Không yêu cầu agent làm tất cả trong một lần.

## Prompt 1 — Analyze and plan
Đọc `README.md`, `AGENTS.md` và toàn bộ tài liệu trong `docs/`. Kiểm tra project hiện tại. Chưa code ngay. Hãy:
1. Tóm tắt yêu cầu và các rủi ro.
2. Đề xuất kiến trúc phù hợp với vanilla HTML/CSS/JS.
3. Tạo `IMPLEMENTATION_PLAN.md` với task nhỏ, dependency và acceptance criteria.
4. Liệt kê thông tin Supabase cần tôi cấu hình.
5. Nêu phần nào cần chuẩn bị thủ công.

## Prompt 2 — Build UI shell
Triển khai giao diện VibeChat responsive bằng HTML/CSS/JS với dữ liệu mock tạm thời, nhưng tách data layer để thay bằng Supabase dễ dàng. Tạo login screen, sidebar, conversation list, chat window, message composer, user search và sticker picker. Chưa giả vờ có realtime. Đảm bảo desktop/mobile states. Sau khi làm xong, kiểm tra console và báo cách chạy.

## Prompt 3 — Supabase foundation
Tích hợp Supabase client theo tài liệu architecture. Tạo `.env.example`, không tạo credentials giả. Tạo SQL schema và RLS migration dựa trên `03_DATABASE_AND_RLS.md`. Giải thích cách chạy SQL trong Supabase. Không tắt RLS để né lỗi. Chưa triển khai service role key ở frontend.

## Prompt 4 — Authentication and profiles
Triển khai sign up, sign in, sign out, session restore và profile. Xử lý email verification theo cấu hình project. Bảo vệ chat view. Test các trường hợp lỗi và loading. Không lưu password trong database riêng.

## Prompt 5 — Direct conversations
Triển khai tìm user theo username và mở/tạo direct conversation. Không để tạo conversation trùng. Nếu cần, tạo RPC an toàn và giải thích SQL, quyền EXECUTE, search_path. Chỉ cho user tham gia conversation đọc danh sách và dữ liệu liên quan.

## Prompt 6 — Realtime text messaging
Triển khai load message history, gửi text, subscribe realtime cho conversation hiện tại. Đảm bảo:
- sender_id lấy từ session hiện tại, không tin input client.
- Không nhận event từ conversation cũ sau khi chuyển chat.
- Không render duplicate khi insert response và realtime event cùng tới.
- Có error/retry state.
Test bằng hai tài khoản ở hai browser session.

## Prompt 7 — Image sharing
Triển khai chọn ảnh, preview, kiểm tra MIME type và giới hạn dung lượng. Upload vào private bucket `chat-attachments` theo path có conversation id và UUID ngẫu nhiên. Kiểm tra quyền thành viên ở Storage policy. Lưu file path trong message, không lưu base64. Dùng signed URL có thời hạn để hiển thị. Xử lý upload thành công nhưng insert message thất bại.

## Prompt 8 — Sticker feature
Tạo catalog 6–12 sticker từ asset local có giấy phép phù hợp. Tạo sticker picker. Khi gửi, lưu `message_type='sticker'` và `sticker_id`. Khi render, chỉ map ID từ catalog tin cậy sang asset path; không nhận URL tùy ý từ message. Tối ưu hiển thị mobile.

## Prompt 9 — Security review
Review toàn bộ schema, RLS, Storage policies và client code. Kiểm tra user không thể:
- Đọc conversation không tham gia.
- Gửi message bằng sender_id giả.
- Thêm mình vào conversation bất kỳ.
- Đọc file ảnh không được phép.
- Thực thi script thông qua nội dung message.
Báo cáo vấn đề theo mức độ nghiêm trọng và sửa các lỗi có thể sửa an toàn.

## Prompt 10 — Final QA and deployment
Chạy checklist trong `06_TEST_CHECKLIST.md`. Sửa lỗi. Tạo hướng dẫn deploy Vercel/Cloudflare Pages và cấu hình environment variables. Không đưa secrets vào repository. Viết README cuối cùng gồm setup, SQL setup, run locally, deploy và known limitations. Báo rõ tính năng nào đã được kiểm thử và tính năng nào chưa.
