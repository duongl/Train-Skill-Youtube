# Persona Giọng Kể Chuyện — `tran-thanh` (Trầm Ấm, Sâu Lắng & Chữa Lành)

## 1. Chất Giọng & Phong Cách
- **Đặc trưng**: Nam trầm ấm, giàu nội lực, khẩu âm Nam Bộ nhẹ nhàng rõ chữ, truyền cảm tự nhiên và biết lắng giọng ở những câu chiêm nghiệm đắt giá.
- **Phù hợp nhất cho**:
  - Skill `video-phat-giao-triet-ly` (Phật học giải mã tâm lý đời thường, chuyện thiền 40 giây, câu hỏi phản trực giác).
  - Các đoạn đúc kết cảm xúc sâu sắc, tâm sự đêm khuya, chữa lành & lối sống chậm.

## 2. Quy Tắc Viết Kịch Bản & Gắn Thẻ `tone`
1. **Giữ câu trọn vẹn theo từng ý (tránh ngắt vụn)**: Mỗi dòng `script.json` dài `15–32 chữ` (1 câu hoàn chỉnh hoặc 1 mục trọn vẹn) để giọng đọc liền mạch, không lặp lại tiếng lấy hơi đầu câu (`strip_leading_breath: true`).
2. **Dùng dấu phẩy `,` để tạo nhịp nhấn tinh tế**: Đặt dấu phẩy ngay trước từ khóa muốn hạ giọng nhấn sâu (`"Tâm an, thì vạn sự tự khắc sẽ bình an."`).
3. **Thẻ `tone` khuyên dùng**:
   - `chapter_title`: Mở đầu câu hỏi hook 3 giây đầu (tò mò, rõ nét).
   - `normal`: Dẫn giải ấm áp, tự nhiên.
   - `serious`: Kể chuyện thiền / phân tích tâm lý lắng đọng.
   - `punchline`: Câu chốt cuối video (chậm `0.92x`, nghỉ sâu trước `0.25s` và sau `0.85s`).
