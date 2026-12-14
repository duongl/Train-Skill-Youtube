---
name: video-phat-giao-triet-ly
description: Dựng video dọc 9:16 chuẩn TikTok/Reels/Shorts chủ đề Phật giáo, lời dạy cuộc sống, chiêm nghiệm nhân sinh, chữa lành & triết lý sống. Hỗ trợ clone giọng đọc cảm xúc có nhấn nhá và khoảng nghỉ bằng OmniVoice GPU (mặc định `nguyen-vuong`), bố cục chia 3 tầng nền tối thanh lịch (tiêu đề trắng-vàng + thanh dọc trắng trên-trái, khung ảnh/video toàn màn ở giữa, phụ đề bouncing 3–5 chữ highlight ô đỏ theo nhịp + thanh dọc trắng dưới-phải), tự động tìm ảnh footage chất lượng cao không logo (Unsplash, Openverse, Wikimedia Commons, Pexels/Pixabay) với hiệu ứng Ken Burns ngẫu nhiên (zoom in, zoom out, pan trái, pan phải) phủ kín 100% không crop xấu hay hở viền, nhạc nền thiền êm dịu chuẩn -14.0 LUFS và xuất duy nhất 1 file .mp4.
---

# Video Phật Giáo & Lời Dạy Cuộc Sống (9:16 TikTok / Reels / Shorts)

Skill chuyên dụng để biến **bất kỳ đoạn văn / bài giảng / lời dạy cuộc sống nào** thành video dọc `9:16` (`1080×1920`, `30 fps`, `H.264 BT.709`) sang trọng, sâu lắng, dễ viral trên TikTok, Facebook Reels và YouTube Shorts.

---

## 1. Bố Cục Chuẩn 2 Pha Thương Hiệu `Tamyen360` (`1080×1920`, Mặc định)

1. **Pha 1 — 7 Giây Đầu Khóa Mắt (`0.0s .. 7.0s`, Nano Banana Hook Card)**:
   - Nửa trên (`y = 0 .. 1140px`): Ảnh/video toàn màn chuyển động Ken Burns mượt + **logo trắng mờ `Tamyen360`** (`channel-assets/tamyen360/tamyen360_logo_white.png`, opacity ~68%) ở góc trên trái safe-zone.
   - Nửa dưới: Khung giấy xé viền lá vàng sang trọng do Nano Banana tạo (`channel-assets/tamyen360/tamyen360_hook_card.png`) nền ngọc lục bảo pha đồng trầm, kèm badge `Tamyen360` (trên-trái), thẻ trụ cột nội dung (`TÂM LÝ ĐỜI THƯỜNG` / `CHUYỆN THIỀN 40S` trên-phải), và văn bản Hook căn giữa kết hợp **In đậm (`BeVietnamPro-Bold`) + In nghiêng Serif (`SVN-Times New Roman Bold Italic`) + Chữ cách điệu (`UTM ThuPhap Thien An`) + Ô Highlight đỏ son (`[từ khóa]`)**.
2. **Pha 2 — Từ Giây Thứ 7 Về Sau (`7.0s .. hết`, Chuyển Cảnh Mượt `0.55s`)**:
   - **Nền thương hiệu cao cấp** chuyển sắc Ngọc Lục Bảo trầm → Nâu Gỗ Đàn Hương (`#112822 → #362014`) phủ họa tiết mây sen vàng siêu nhẹ (không dùng xám đơn điệu).
   - **Tầng Trên (`y = 0 .. 580px`)**: Logo trắng mờ `Tamyen360` + thanh dọc vàng cổ điển bên trái + Tiêu đề kết hợp **In đậm + *In nghiêng vàng cổ* + [Ô highlight đỏ]** (`title_rich`).
   - **Tầng Giữa (`y = 580 .. 1340px`, `1080×760px`)**: Khung ảnh toàn màn viền chỉ vàng 3px, xoay vòng ngẫu nhiên Ken Burns (`zoom_in`, `zoom_out`, `pan_left`, `pan_right`) phủ kín 100% không hở viền + crossfade `0.45s`.
   - **Tầng Dưới (`y = 1340 .. 1920px`)**: Thanh dọc vàng cổ đối xứng bên phải + phụ đề **bouncing 3–5 chữ** căn thẳng chân chữ với ô highlight đỏ son nhảy đúng nhịp giọng đọc.
   - *(Vẫn giữ chế độ `"brand": "classic"` nền xám than tối giản khi cần dựng cho khách riêng).*

## 2. Giọng Đọc Clone OmniVoice Chủ Đạo & Cú Pháp Chữ Cách Điệu

- Giọng chủ đạo của kênh **`Tamyen360`**: **`tran-thanh`** (`voice/tran-thanh/`, trầm ấm, nội lực, khẩu âm Nam Bộ tự nhiên, `strip_leading_breath: true`). Giọng phụ dự phòng/khách riêng: **`nguyen-vuong`**.
- Cú pháp nhấn kiểu chữ trực tiếp trong `hook_card_text` và `title_rich`:
  - Chữ thường: In đậm `BeVietnamPro`
  - `*cụm từ*`: In nghiêng sang trọng `SVN-Times New Roman Bold Italic`
  - `[từ khóa]`: Highlight nổi bật trong ô đỏ son bo tròn
  - `~từ cách điệu~`: Chữ thư pháp `UTM ThuPhap Thien An`
- **BẮT BUỘC đọc `voice/nguyen-vuong/persona.md` trước khi chia câu `script.json`**.
- Nguyên tắc để OmniVoice đọc **có nhấn nhá, khoảng nghỉ và cảm xúc sâu lắng**:
  1. Tách đoạn văn thành từng câu/ý ngắn `10–24 chữ` (mỗi gạch đầu dòng / mỗi vế ý là 1 dòng JSON riêng).
  2. Gắn thẻ `tone` phù hợp:
     - `chapter_title`: câu mở chủ đề hoặc tên từng mục (`"Trong tình yêu."`, `"Trong cuộc sống và sự nghiệp."`).
     - `normal`: câu diễn giải ấm áp, đều nhịp.
     - `serious`: câu sâu lắng, chậm rãi, nhấn ý chiêm nghiệm.
     - `punchline`: câu đúc kết cuối cùng (chậm `0.92x`, nghỉ trước `0.28s` và sau `0.85s`).
  3. Viết số ngắn thành chữ trong phần `text` đọc (`3` → `ba`) nhưng giữ hiển thị tự nhiên (`3` hoặc `ba`) ở trường `caption` nếu muốn.
- **Train giọng mới cho khách bất kỳ**:
  - Lấy file ghi âm ~25–40s ít tạp âm, chọn đoạn 8–10s sạch nhất không vấp → lọc `highpass=80, afftdn, loudnorm` ra `24kHz mono` (`ref_clean.wav`) → ghi đúng `ref_text.txt`, `profile.json`, `persona.md`, đăng ký vào `voice/voices.json` → pre-compute `voice_prompt.pt` bằng `tools/OmniVoice/.venv/Scripts/python.exe`.

---

## 3. Tự Tìm Ảnh Footage Không Logo (`scripts/fetch_footage.py`)

Khi khách không có video gốc, chạy `fetch_footage.py` để tự tìm ảnh chất lượng cao **100% miễn phí, không watermark/logo** từ nhiều nguồn sạch ưu tiên theo thứ tự:
1. **Unsplash** (ảnh nhiếp ảnh nghệ thuật độ phân giải cao, không logo)
2. **Openverse (Creative Commons / Flickr / Pexels / Wikimedia tổng hợp)**
3. **Wikimedia Commons API** (ảnh phong cảnh/chùa chiền/thiên nhiên/đời sống độ phân giải cao)

Mỗi dòng/cảnh trong `project.json` khai báo `image_queries` (2–3 cụm từ khóa tiếng Anh chuẩn nhiếp ảnh theo đúng nội dung câu đó, kèm `motion`: `"auto"` hoặc `"zoom_in" | "zoom_out" | "pan_left" | "pan_right"`). Nếu khách cung cấp sẵn ảnh/clip riêng, điền `media_path` để ưu tiên dùng trực tiếp.

---

## 4. Quy Trình Sản Xuất & Dọn Dẹp Bắt Buộc (`AGENTS.md`)

1. Tạo file đặc tả dự án `_work_tmp/<Ten-Phim>/project.json` (gồm `title_white`, `title_gold`, `voice`, `lines[]` với `text`, `caption`, `tone`, `image_queries`, `motion`).
2. Tìm & kiểm duyệt ảnh footage (mở xem ảnh thực tế bằng `read_file` để đảm bảo 100% không logo, đúng chủ đề, sắc nét):
   ```powershell
   python .agents/skills/video-phat-giao-triet-ly/scripts/fetch_footage.py _work_tmp/<Ten-Phim>/project.json _work_tmp/<Ten-Phim>/footage
   ```
3. Tạo giọng OmniVoice, dựng video `1080×1920` 30fps, hòa nhạc nền thiền êm dịu chuẩn `-14.0 LUFS`, kiểm định tự động và xuất MP4:
   ```powershell
   python .agents/skills/video-phat-giao-triet-ly/scripts/build_video.py _work_tmp/<Ten-Phim>/project.json --name <Ten-Phim>
   ```
4. **QC Thành Phẩm & Xóa Sạch 100% File Tạm**:
   - Trích nhanh bảng 6–9 frame + audio từ file `.mp4` thành phẩm để kiểm tra bố cục, phụ đề highlight đỏ, chất lượng giọng đọc & nhạc nền.
   - Xóa sạch 100% `_work_tmp/` và tệp QC tạm ngay sau khi duyệt — chỉ giữ lại **duy nhất 1 file `.mp4`** trong `output\<Ten-Phim>-9x16\<Ten-Phim>-9x16.mp4`.
