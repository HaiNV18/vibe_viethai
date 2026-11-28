# VibeChat — Manual Test Checklist

Dùng hai tài khoản riêng biệt: User A và User B. Mở hai browser session độc lập.

## Authentication
- [ ] User A đăng ký thành công.
- [ ] User B đăng ký thành công.
- [ ] Đăng xuất và đăng nhập lại được.
- [ ] Refresh vẫn giữ session hợp lệ.
- [ ] Guest không truy cập được chat view.

## Profile and discovery
- [ ] User A cập nhật username.
- [ ] User B tìm thấy User A theo username.
- [ ] Search không hiển thị email hoặc dữ liệu nhạy cảm.
- [ ] Username trùng bị từ chối.

## Conversation
- [ ] A bắt đầu chat với B.
- [ ] B thấy conversation tương ứng.
- [ ] A mở lại chat không tạo conversation trùng.
- [ ] User C không thể truy cập conversation của A và B.

## Text messages
- [ ] A gửi text cho B.
- [ ] B nhận realtime không cần reload.
- [ ] Refresh vẫn còn message.
- [ ] Message rỗng không gửi được.
- [ ] Nội dung có ký tự HTML/script được hiển thị như text, không thực thi.

## Images
- [ ] Upload ảnh hợp lệ thành công.
- [ ] Preview hoạt động.
- [ ] File không phải ảnh bị từ chối.
- [ ] File vượt giới hạn bị từ chối.
- [ ] B xem được ảnh theo quyền.
- [ ] User C không truy cập được ảnh riêng tư.

## Stickers
- [ ] Sticker picker mở/đóng được.
- [ ] Chọn sticker gửi thành công.
- [ ] Sticker hiển thị ở cả hai phiên.
- [ ] Sticker ID không nằm trong catalog không được render như HTML tùy ý.

## Realtime and responsive
- [ ] Chuyển conversation không nhận message từ channel cũ.
- [ ] Không xuất hiện message duplicate.
- [ ] Có trạng thái lỗi khi mất mạng.
- [ ] Desktop layout hoạt động.
- [ ] Mobile layout hoạt động.
- [ ] Composer không bị bàn phím che.

## Security
- [ ] RLS bật trên tất cả bảng chứa dữ liệu người dùng.
- [ ] Không có service role key trong source frontend.
- [ ] Storage bucket private.
- [ ] User không thể giả sender_id.
- [ ] User không thể insert message vào conversation không tham gia.
