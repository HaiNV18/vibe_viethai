# VibeChat — UI/UX Specification

## Visual direction
- Phong cách messenger hiện đại, thân thiện, tinh gọn.
- Mặc định light theme hoặc dark theme nhất quán; ưu tiên dark theme nếu phù hợp concept.
- Không sao chép logo, tên gọi hoặc nhận diện thương hiệu của Messenger/Discord.
- Dùng typography dễ đọc, khoảng trắng thoáng, màu accent nhất quán.

## Desktop layout
- Sidebar trái: logo VibeChat, ô tìm kiếm, danh sách cuộc trò chuyện, avatar tài khoản.
- Main: header cuộc trò chuyện, message timeline, composer.
- Optional right panel: thông tin người đang chat; có thể bỏ trong MVP để tiết kiệm thời gian.

## Mobile layout
- View 1: danh sách hội thoại.
- View 2: màn hình chat có nút Back.
- Composer luôn dễ thao tác, không bị bàn phím che.
- Sticker picker và image preview phải vừa màn hình.

## Components
1. `AuthForm`
2. `AppSidebar`
3. `ConversationList`
4. `ConversationItem`
5. `ChatHeader`
6. `MessageList`
7. `MessageBubble`
8. `MessageComposer`
9. `AttachmentButton`
10. `ImagePreview`
11. `StickerPicker`
12. `UserSearch`
13. `ProfileMenu`
14. `Toast` / `InlineError`

## Message rendering
- Text: bubble chứa nội dung, xuống dòng hợp lý.
- Image: thumbnail có giới hạn chiều rộng/chiều cao; click mở ảnh lớn.
- Sticker: ảnh lớn hơn emoji nhưng có max-size để không phá layout.
- Tin của mình căn phải; tin người khác căn trái.
- Hiển thị timestamp nhỏ, không lặp quá dày.
- Không render HTML từ message content.

## States
- Loading conversations.
- No conversations yet.
- No conversation selected.
- Loading message history.
- Sending message.
- Uploading image.
- Realtime disconnected / reconnecting.
- Failed to send with retry affordance.
- Empty search result.
- Auth error / validation error.

## Accessibility
- Tất cả button có accessible name.
- Input có label hoặc aria-label.
- Focus ring rõ.
- Có thể thao tác bằng keyboard ở các chức năng chính.
- Không chỉ dùng màu để truyền đạt trạng thái.
