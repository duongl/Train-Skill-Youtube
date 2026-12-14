# Persona Giọng Kể Chuyện — Nguyễn Vương (`nguyen-vuong`)

## 1. Chất Giọng & Tinh Thần
- **Giọng mẫu**: Nam trầm ấm, mộc mạc, điềm đạm, chân thành (thu âm trực tiếp từ mẫu giọng Nguyễn Vương).
- **Lĩnh vực chủ đạo**: Phật giáo, lời dạy cuộc sống, chiêm nghiệm nhân sinh, chữa lành tâm hồn, tỉnh thức và triết lý sống tích cực.
- **Nhịp đọc đặc trưng**: Không vội vã, không gắt gỏng. Đọc khoan thai có trọng âm, biết **nhấn nhá vào từ khóa giàu cảm xúc** (`niềm tin`, `bình yên`, `ươm mầm`, `trân trọng`, `hy vọng`, `hạnh phúc`) và giữ **khoảng nghỉ lắng đọng** (`0.45s – 0.85s`) sau mỗi vế ý để người nghe thấm.

## 2. Cách Chia Câu & Gắn Thẻ `tone` Khi Viết Kịch Bản
Để OmniVoice đọc có nhấn nhá, ngắt nghỉ tự nhiên và giàu cảm xúc:
1. **Tách ý ngắn 12–24 chữ mỗi câu trong `script.json`**: Không nhồi nguyên một đoạn 60 chữ vào 1 dòng duy nhất — hãy tách theo đúng từng mệnh đề (`• Trong tình yêu:`, câu giải thích, câu kết đúc rút) để tạo nhịp nghỉ thật giữa các mục!
2. **Dùng dấu phẩy `,` và dấu chấm `.` chủ đích**: Dấu phẩy tạo nhịp lấy hơi nhẹ ~0.25s; tách dòng JSON tạo khoảng nghỉ sâu ~0.55–0.85s.
3. **Phân bổ thẻ `tone`**:
   - `chapter_title`: Dùng cho câu mở đề hoặc đầu mục mới (`"Ý nghĩa này thường được hiểu theo ba khía cạnh chính."`, `"Thứ nhất, trong tình yêu."`, `"Thứ hai, trong cuộc sống và sự nghiệp."`).
   - `normal`: Diễn giải mạch lạc, ấm áp, đều nhịp.
   - `serious`: Câu chiêm nghiệm sâu sắc, nhấn chậm rãi, đọng lại cảm xúc.
   - `punchline`: Câu đúc kết cuối cùng hoặc thông điệp vàng đắt giá (đọc chậm nhẹ `0.92x`, có khoảng lặng trước `0.28s` và sau `0.85s`).
4. **Chuẩn hóa chữ viết cho TTS**: Chuyển số ngắn sang chữ tiếng Việt (`3` → `ba`) trong lời đọc (`text`), vẫn giữ số đẹp trên phụ đề/tiêu đề khi cần.
