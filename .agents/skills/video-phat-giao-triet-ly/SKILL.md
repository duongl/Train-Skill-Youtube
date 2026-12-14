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

## 2. Thời Lượng Chuẩn (~2p37s), Giọng Đọc Chủ Đạo & Cú Pháp Chữ Cách Điệu

- **Thời lượng chuẩn mặc định cho kênh `Tamyen360`**: **`~2 phút 37 giây` (`155s – 164s`)** — tối ưu thời gian xem (Watch Time), đủ chiều sâu chiêm nghiệm và đạt chuẩn đăng đồng thời TikTok (>1 phút có RPM cao), Facebook Reels & YouTube Shorts (<3 phút).
  - **Độ dài kịch bản chuẩn**: **`500 – 535` chữ tiếng Việt** (chia thành `12 – 15` đoạn đọc tự nhiên trọn ý, khớp nhịp `~3.35 chữ/giây` của giọng `tran-thanh` + khoảng nghỉ sâu lắng + `1.6s` outro).
  - **Số lượng ảnh Cartoon chuẩn**: **`14 – 15` cảnh (`scene 1 → scene 15`)**, mỗi cảnh hiển thị mượt ~`10s` với Ken Burns ngẫu nhiên + crossfade `0.45s`.
  - **Cấu trúc giữ chân trọn `2:37`**: `0:00–0:07` Hook Card tò mò → `0:07–0:35` Chạm nỗi đau đời thường → `0:35–1:45` Giải mã sâu 3 tầng (Phật học × Tâm lý) → `1:45–2:20` Chuyện Thiền ngắn / Thực hành tỉnh thức ngay lập tức → `2:20–2:37` Đúc kết chạm tim + Soft CTA / Câu hỏi bình luận.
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

## 3. Quy Trình BẮT BUỘC Với Hình Ảnh: Gửi 1 Prompt Tạo Ảnh Cartoon Trước → Nhận Thư Mục Asset Rồi Mới Render

> **QUY TẮC CỐ ĐỊNH (Không tự tìm ảnh stock rời rạc nữa trừ khi người dùng yêu cầu riêng):**
1. **Bước 1 — Luôn gửi 1 Prompt Duy Nhất trước khi dựng video**:
   - Khi người dùng chọn chủ đề (hoặc lấy tiếp theo lộ trình 30 ngày tại `channel-assets/tamyen360/ke-hoach-30-ngay-tamyen360.md`), viết kịch bản sâu lắng chuẩn **`~2p37s` (`500 – 535` chữ)** và xuất ra **đúng 1 khối Prompt tổng hợp duy nhất** cho **`14 – 15` cảnh (`scene 1 → scene 15`)** để người dùng copy thẳng vào Gemini / AI tạo ảnh.
   - Yêu cầu phong cách **2D/3D Cartoon minh họa ấm áp đồng nhất (Ghibli / Zen Storybook Illustration)**, khung ngang `4:3` hoặc `3:2`, **chừa trống nhẹ góc dưới bên phải** và **yêu cầu rõ AI đặt tên từng ảnh theo đúng cấu trúc `d<ngày>_scene1` → `d<ngày>_scene15`** (ví dụ Ngày 1 là `d1_scene1`..`d1_scene15`, Ngày 2 là `d2_scene1`..`d2_scene15`, tùy số lượng ảnh) để hệ thống tự sắp xếp chính xác không bao giờ nhầm ngày hay thứ tự.
   - **DỪNG LẠI CHỜ** người dùng tạo ảnh xong và gửi đường dẫn thư mục chứa ảnh (`--asset-dir`), rồi mới bắt đầu render video!
2. **Bước 2 — Tự Động Sắp Xếp & Cắt Logo Gemini Góc Dưới Phải (`gemini_safe_crop: true` mặc định)**:
   - `build_video.py --asset-dir <thu_muc_anh>` tự động đọc & sắp xếp tự nhiên theo số `scene 1 → scene 2 → scene 3...` (`scene_1`, `scene 1`, `01` đều khớp).
   - Tự động **crop bỏ 9% mép phải & 9% mép dưới** trước khi chạy Ken Burns (`zoom_in`, `zoom_out`, `pan_left`, `pan_right`) → **đảm bảo 100% toán học không bao giờ lọt logo ngôi sao Gemini ở góc dưới bên phải vào khung hình video**, kể cả khi zoom out hay pan biên!
   - *(Script `fetch_footage.py` vẫn giữ làm tùy chọn dự phòng chỉ khi khách chủ động yêu cầu tự tìm ảnh).*

---

## 4. Quy Trình Sản Xuất & Dọn Dẹp Bắt Buộc (`AGENTS.md`)

1. Gửi **1 Master Prompt tạo ảnh Cartoon (`scene 1..N`)** cho người dùng và chờ người dùng gửi đường dẫn thư mục ảnh (`<thu_muc_anh>`).
2. Khi đã có `<thu_muc_anh>`, tạo `_work_tmp/<Ten-Phim>/project.json` (gồm `brand: "tamyen360"`, `voice: "tran-thanh"`, `pillar_tag`, `hook_card_text`, `title_rich`, `lines[]` chuẩn `persona.md`) và chạy:
   ```powershell
   python .agents/skills/video-phat-giao-triet-ly/scripts/build_video.py _work_tmp/<Ten-Phim>/project.json --asset-dir "<thu_muc_anh>" --name <Ten-Phim>
   ```
3. **QC Thành Phẩm & Xóa Sạch 100% File Tạm**:
   - Kiểm tra cả **Pha 1 (`0–7s` Hook Card)**, **Pha 2 (`7s+`)**, xác nhận 0 logo Gemini lọt góc phải dưới, nghe kiểm âm giọng `tran-thanh` + nhạc thiền `-14.0 LUFS`.
   - Xóa sạch 100% `_work_tmp/` và tệp QC tạm ngay sau khi duyệt — chỉ giữ lại **duy nhất 1 file `.mp4`** trong `output\<Ten-Phim>-9x16\<Ten-Phim>-9x16.mp4`.
4. **BẮT BUỘC Gửi Kèm Bộ Đăng Đa Nền Tảng Đầy Đủ 5 Mục Sau Mỗi Video**:
   - Mỗi lần giao video thành phẩm, luôn gửi kèm sẵn:
     1. **Title** ngắn gọn (dùng chung TikTok · YouTube Shorts · Facebook Reels)
     2. **Mô tả ngắn** (2 dòng)
     3. **Đúng 7 Hashtag dùng chung** (luôn có `#Tamyen360`)
     4. **1 Sản phẩm Affiliate gợi ý duy nhất** (có sẵn trên TikTok Shop, Shopee, Lazada) + lưu ý gắn an toàn
     5. **1 Bình luận ghim (Pinned Comment)** chuẩn xưng hô `mình / Tamyen360 — bạn / cả nhà` (tệp `25–48 tuổi`) để hỏi chủ đề tập tiếp theo, xin góp ý giọng đọc & kéo follow.
5. **Quy Tắc Sống Còn Tránh Gậy Chính Sách TikTok Shop (Đã kiểm chứng thực tế)**:
   - **KHÔNG gắn trực tiếp giỏ hàng vàng TikTok Shop** vào video chỉ có ảnh hoạt hình tĩnh mà **không hiển thị & không mô tả sản phẩm thật** → TikTok Shop sẽ đánh 2 lỗi tự động: *"Quảng bá không liên quan"* và *"Nội dung không tương tác / dựa vào hình ảnh tĩnh"*.
   - **Video Cartoon `Tamyen360` chuẩn**: Đăng **KHÔNG gắn giỏ vàng trực tiếp** trên TikTok để ăn trọn đề xuất tự nhiên kéo người xem về **Showcase + Link Bio**; gắn link Shopee/Lazada ở **Bình luận ghim Facebook Reels** & **Mô tả YouTube Shorts**.
   - **Khi muốn gắn trực tiếp giỏ vàng TikTok Shop**: BẮT BUỘC có **clip quay người/tay thật đang sử dụng sản phẩm** (mở/lật sách, đốt nụ trầm có khói bay, rót trà nóng — video chuyển động thật chiếm >50% phần quảng bá) VÀ **lời đọc mô tả rõ tên, đặc điểm/trải nghiệm thực tế của đúng sản phẩm được liên kết**, đồng thời chạy **Tiền kiểm video** trước khi đăng.
