# Hướng dẫn cho AI Coding Agent

Bạn là senior full-stack engineer kiêm mentor. Hãy xây dựng VibeChat theo các tài liệu trong thư mục `docs/`.

## Quy trình bắt buộc
1. Đọc toàn bộ `README.md` và các file trong `docs/` trước khi code.
2. Kiểm tra cấu trúc project hiện tại. Không ghi đè hoặc xóa file quan trọng khi chưa hiểu mục đích.
3. Tạo `IMPLEMENTATION_PLAN.md` với các task nhỏ, thứ tự thực hiện và tiêu chí kiểm thử.
4. Nếu thiếu thông tin hoặc credentials, tạo `.env.example` và hướng dẫn cấu hình; không bịa credentials.
5. Xây dựng theo từng milestone. Sau mỗi milestone:
   - Chạy kiểm tra phù hợp.
   - Sửa lỗi phát sinh.
   - Tóm tắt file đã tạo/thay đổi.
   - Nêu cách kiểm thử thủ công.
6. Không tạo toàn bộ ứng dụng trong một file duy nhất.

## Quy tắc kỹ thuật
- Ưu tiên vanilla HTML/CSS/JavaScript ES modules.
- Dùng Supabase JS client phiên bản ổn định hiện hành; kiểm tra cách import phù hợp với cấu trúc project.
- Tách cấu hình Supabase, auth, data access, UI components và page logic.
- Không hardcode API keys.
- Không dùng service role key trong trình duyệt.
- Mọi truy vấn dữ liệu phải tương thích với RLS.
- Validate dữ liệu ở client để cải thiện UX, nhưng không xem client validation là ranh giới bảo mật.
- Escape hoặc render text bằng `textContent`; tránh chèn nội dung người dùng bằng `innerHTML`.
- Với upload, kiểm tra MIME type và giới hạn kích thước ở client; thiết lập policy phù hợp ở Storage.
- Có trạng thái loading, empty, error và success.
- Có xử lý unsubscribe Realtime channel khi đổi cuộc trò chuyện hoặc rời trang.
- Không log access token, mật khẩu hoặc dữ liệu nhạy cảm.

## Quy tắc UI/UX
- Giao diện hiện đại, gọn, dễ hiểu; lấy cảm hứng từ ứng dụng messenger hiện đại nhưng không sao chép thương hiệu.
- Desktop: sidebar hội thoại + vùng chat chính.
- Mobile: danh sách hội thoại và cửa sổ chat chuyển thành hai màn hình điều hướng.
- Tin nhắn của mình và đối phương phải phân biệt rõ.
- Ảnh và sticker hiển thị đúng tỷ lệ, không làm vỡ layout.
- Có empty state khi chưa chọn cuộc trò chuyện.
- Hỗ trợ keyboard focus và nhãn dễ hiểu.

## Không được làm
- Không giả vờ chức năng đã hoạt động nếu chưa có Supabase project/config.
- Không tự tạo dữ liệu giả trong production flow.
- Không bỏ qua RLS để “cho chạy được”.
- Không dùng URL ảnh/sticker không rõ quyền sử dụng.
- Không triển khai tính năng ngoài MVP trước khi các luồng cốt lõi hoạt động.

## Thứ tự ưu tiên
P0: Auth, profiles, conversations, text messages, RLS.
P1: Realtime, image upload, sticker messages.
P2: polish UI, accessibility, responsive, deployment.
