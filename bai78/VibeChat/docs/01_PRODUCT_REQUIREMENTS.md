# VibeChat — Product Requirements Document

## 1. Product summary
VibeChat là ứng dụng nhắn tin web đơn giản phục vụ mục tiêu học tập Vibe Coding. Người dùng có thể tạo tài khoản, tìm người khác, trò chuyện 1-1, gửi ảnh và sticker.

## 2. User roles
- Guest: chưa đăng nhập.
- Authenticated user: người dùng đã đăng nhập.

Không có admin dashboard trong MVP.

## 3. User stories

### Authentication
- Là guest, tôi có thể đăng ký bằng email và password.
- Là guest, tôi có thể đăng nhập.
- Là user, tôi có thể đăng xuất.
- Là user, tôi có thể cập nhật username, display name và avatar.

### Discover users
- Là user, tôi có thể tìm người dùng theo username.
- Tôi không nhìn thấy email hoặc thông tin riêng tư của người khác trong kết quả tìm kiếm.

### Conversations
- Là user, tôi có thể bắt đầu cuộc trò chuyện 1-1 với một người dùng khác.
- Nếu cuộc trò chuyện đã tồn tại, ứng dụng mở cuộc trò chuyện cũ thay vì tạo bản ghi trùng.
- Tôi chỉ thấy các cuộc trò chuyện mà tôi là thành viên.

### Messages
- Là thành viên cuộc trò chuyện, tôi có thể gửi tin nhắn văn bản.
- Tin nhắn mới xuất hiện realtime cho các thành viên đang mở cuộc trò chuyện.
- Tin nhắn được lưu và vẫn còn sau khi refresh.
- Tin nhắn hiển thị người gửi và thời gian.

### Images
- Tôi có thể chọn ảnh từ thiết bị.
- Tôi thấy preview trước khi gửi.
- Khi gửi, ảnh được upload lên Supabase Storage; message lưu đường dẫn ảnh.
- Ảnh chỉ được truy cập bởi người có quyền theo thiết kế Storage policy.

### Stickers
- Tôi có thể mở sticker picker.
- Tôi có thể chọn sticker có sẵn và gửi.
- Sticker hiển thị trong hội thoại như một loại message riêng.
- Bộ sticker MVP dùng asset tự tạo hoặc asset có giấy phép phù hợp.

## 4. Screens
1. Login / Sign up.
2. Main chat layout.
3. User search modal/panel.
4. Profile editor.
5. Sticker picker.

## 5. Acceptance criteria
- Không đăng nhập: không truy cập được màn hình chat.
- Đăng ký thành công: profile được tạo hoặc có hướng dẫn hoàn thiện profile.
- Tìm user: chỉ trả về username/display name/avatar cần thiết.
- Tạo chat: không tạo duplicate direct conversation cho cùng cặp thành viên.
- Gửi text: message được lưu và hiển thị.
- Realtime: phiên thứ hai nhận message mới mà không reload.
- Gửi ảnh: file upload thành công, message có type `image` và file path hợp lệ.
- Gửi sticker: message có type `sticker` và sticker identifier hợp lệ.
- RLS: user A không thể đọc conversation mà A không tham gia.
- Responsive: luồng đăng nhập, chọn chat, gửi text/ảnh/sticker hoạt động trên mobile.

## 6. Out of scope
Group chat, voice/video, calls, push notification, E2E encryption, message edit/delete, GIF search, online presence nâng cao.
