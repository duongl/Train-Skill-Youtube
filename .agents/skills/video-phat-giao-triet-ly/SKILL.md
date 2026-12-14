---
name: video-phat-giao-triet-ly
description: Dựng video dọc 9:16 chuẩn TikTok/Reels/Shorts chủ đề Phật giáo, lời dạy cuộc sống, chiêm nghiệm nhân sinh, chữa lành & triết lý sống. Hỗ trợ clone giọng đọc cảm xúc có nhấn nhá và khoảng nghỉ bằng OmniVoice GPU (mặc định `nguyen-vuong`), bố cục chia 3 tầng nền tối thanh lịch (tiêu đề trắng-vàng + thanh dọc trắng trên-trái, khung ảnh/video toàn màn ở giữa, phụ đề bouncing 3–5 chữ highlight ô đỏ theo nhịp + thanh dọc trắng dưới-phải), tự động tìm ảnh footage chất lượng cao không logo (Unsplash, Openverse, Wikimedia Commons, Pexels/Pixabay) với hiệu ứng Ken Burns ngẫu nhiên (zoom in, zoom out, pan trái, pan phải) phủ kín 100% không crop xấu hay hở viền, nhạc nền thiền êm dịu chuẩn -14.0 LUFS và xuất duy nhất 1 file .mp4.
---

# Video Phật Giáo & Lời Dạy Cuộc Sống (9:16 TikTok / Reels / Shorts)

Skill chuyên dụng để biến **bất kỳ đoạn văn / bài giảng / lời dạy cuộc sống nào** thành video dọc `9:16` (`1080×1920`, `30 fps`, `H.264 BT.709`) sang trọng, sâu lắng, dễ viral trên TikTok, Facebook Reels và YouTube Shorts.

---

## 1. Bố Cục Chuẩn 3 Tầng (`1080×1920`)

1. **Tầng Trên (`y = 0 .. 580px`) — Tiêu Đề Chủ Đề Nổi Bật**:
   - Nền xám than trầm (`#3A3835` chuyển nhẹ `#33312E`), tạo cảm giác tĩnh lặng, sang trọng, chuẩn nội dung triết lý/Phật giáo.
   - **Thanh dọc trắng nhấn bố cục** bên trái (`x = 88px`, rộng `14px`), căn tự động theo chiều cao khối tiêu đề và nằm trọn trong safe-zone trên (`y >= 150px`).
   - **Tiêu đề 2 sắc độ (In hoa, `BeVietnamPro-Black`)**:
     - `title_white` (1–2 dòng đầu): **Trắng sáng (`#FFFFFF`)** — nêu chủ đề chính / câu hỏi dẫn dắt.
     - `title_gold` (1–2 dòng sau): **Vàng ấm (`#F4C829`)** — nhấn thông điệp / cú chốt gây tò mò.
2. **Tầng Giữa (`y = 580 .. 1340px`, kích thước `1080×760px`) — Khung Footage Toàn Màn Không Hở Viền**:
   - Hiển thị video khách gửi **HOẶC** chuỗi ảnh nghệ thuật chất lượng cao không logo do skill tự tìm theo từng ý lời đọc.
   - **Random Keyframe Ken Burns phủ kín 100% (ZERO khoảng trống, ZERO viền đen)**:
     - Tự động xoay vòng ngẫu nhiên 4 chuyển động mượt `easeInOutSine`: `zoom_in`, `zoom_out`, `pan_left`, `pan_right` (không lặp 2 ảnh liền nhau).
     - Luôn chọn ảnh ngang/cận chuẩn (`tỷ lệ 1.15 .. 1.95`, rộng `>= 1200px`) khớp sát khung `1080×760` (`1.42:1`) và kẹp tọa độ trong biên ảnh gốc để **toàn bộ bức ảnh đầy khung, không bị cắt mất chủ thể và tuyệt đối không hở khoảng trống**.
   - **Chuyển cảnh mượt**: Crossfade hòa tan `0.45s` êm dịu đúng theo nhịp đổi ý của giọng đọc.
3. **Tầng Dưới (`y = 1340 .. 1920px`) — Subtitle Bouncing Highlight Đỏ Theo Nhịp (3–5 Chữ)**:
   - Nền xám than đồng bộ + **thanh dọc trắng đối xứng** bên phải (`x = 978px`).
   - **Phụ đề động nằm gọn trên safe-zone đáy TikTok (`y ≈ 1445px`)**:
     - Chia cụm **3–5 chữ mỗi lượt**, in hoa đậm màu trắng viền đen sắc nét.
     - Hiệu ứng **bouncing đàn hồi** mỗi lần nhảy cụm chữ mới.
     - Từ đang đọc được bật **ô highlight đỏ bo tròn (`#D92323`) phát sáng nhẹ** khớp trực tiếp với nhịp năng lượng giọng đọc từng từ.

---

## 2. Giọng Đọc Clone OmniVoice Cảm Xúc & Có Khoảng Nghỉ

- Giọng mặc định cho mảng Phật giáo & Triết lý cuộc sống: **`nguyen-vuong`** (`voice/nguyen-vuong/`).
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
