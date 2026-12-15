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
- **Hồ sơ thương hiệu `Tamyen360`**: Đọc `channel-assets/tamyen360/brand.json` (chứa đầy đủ link YouTube `@tamyen360`, TikTok `@tamyen360`, Facebook Page `Tamyen360`, avatar xanh lá `tamyen360_avatar_green.png`, logo trắng mờ `tamyen360_logo_white.png`, khung 7s `tamyen360_hook_card.png` và lộ trình 30 ngày `ke-hoach-30-ngay-tamyen360.md`).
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

## 3. Quy Trình BẮT BUỘC Với Hình Ảnh & Phễu Đa Nền Tảng "1 Full – 2 Cắt Đoạn" (Cách A)

> **QUY TẮC CỐ ĐỊNH (Không làm TikTok Shop giỏ vàng trực tiếp nữa — 0% dính gậy chính sách!):**
1. **Bước 1 — Luôn gửi 1 Prompt Duy Nhất trước khi dựng video**:
   - Khi người dùng chọn chủ đề (theo lộ trình 30 ngày tại `channel-assets/tamyen360/ke-hoach-30-ngay-tamyen360.md`), viết kịch bản sâu lắng chuẩn **`~2p37s` (`505 – 525` chữ)** kèm đoạn kết **Cách A (~15 giây cuối)**: giới thiệu nhẹ 1 sản phẩm đồng điệu (sách/trà/trầm) hoặc mời khán giả ghé **Bio ủng hộ/Donate động lực cho đội ngũ** + theo dõi YouTube/Facebook `Tamyen360`.
   - Xuất **đúng 1 khối Prompt tổng hợp duy nhất** gồm **`d<ngày>_scene1` → `d<ngày>_scene15`** (15 cảnh truyện Cartoon Ghibli/Storybook ấm áp, khung `4:3`, chừa thoáng góc phải-dưới).
   - **Cảnh Outro dùng chung vĩnh viễn cho mọi tập (`channel-assets/tamyen360/tamyen360_outro.mp4` hoặc `tamyen360_outro.png`)**: Không cần tạo lại ảnh callout mỗi ngày! `build_video.py` tự động nối cảnh Outro chuyển động chung (ping-pong mượt không giật hình, hoặc Ken Burns + đom đóm vàng nhẹ nếu là ảnh `.png`) vào phân đoạn cuối kêu gọi vào **Bio `beacons.ai/tamyen360` / YouTube & Facebook `@tamyen360`**.
   - **DỪNG LẠI CHỜ** người dùng tạo ảnh xong và gửi đường dẫn thư mục chứa ảnh (`--asset-dir`), rồi mới bắt đầu render!
2. **Bước 2 — Nhịp Xuất Đa Nền Tảng "1 Full – 2 Teaser Cắt Đoạn" Trên TikTok**:
   - **Ngày Full TikTok (`Ngày 1, 4, 7, 10, 13, 16, 19, 22, 25, 28`)**: Xuất **1 bản Full `~2:37`** đăng trọn vẹn trên cả **TikTok, YouTube Shorts và Facebook Reels** (`output/Ngay <NN> - Video Dai/Ngay <NN> - Video Dai.mp4`).
   - **Ngày Cắt Đoạn kéo traffic (`Ngày 2–3, 5–6, 8–9, 11–12, ...`)**: Từ cùng 1 kịch bản & thư mục ảnh, xuất song song **2 file riêng biệt** với tên ngắn gọn dễ nhìn trong Windows Explorer (`--exact-name`):
     - **Bản Full `~2:37`**: Đăng **YouTube Shorts & Facebook Reels** (`output/Ngay <NN> - Video Dai/Ngay <NN> - Video Dai.mp4`).
     - **Bản Teaser TikTok (`~1:05–1:15`, cờ `--tiktok-teaser`)**: Dừng đúng cao trào tò mò rồi chuyển sang cảnh outro chung `tamyen360_outro.mp4` + thẻ vàng cổ kéo sang YouTube/Facebook/Bio (`output/Ngay <NN> - TikTok Ngan/Ngay <NN> - TikTok Ngan.mp4`).
3. **Bước 3 — Tự Động Sắp Xếp & Cắt 14% Logo Gemini (`gemini_safe_crop: true` mặc định)**:
   - `build_video.py --asset-dir <thu_muc_anh>` tự động xếp chuẩn `d<ngày>_scene1 → 15` và ghim `d<ngày>_callout` đúng vào phân đoạn cuối; cắt bỏ **14% mép phải & 14% mép dưới** trước Ken Burns để đảm bảo 0% lọt ngôi sao Gemini.

---

## 4. Quy Trình Sản Xuất, Bộ 5 Mục Đăng Bài & Dọn Dẹp Bắt Buộc (`AGENTS.md`)

1. Gửi **1 Master Prompt tạo ảnh Cartoon (`d<ngày>_scene1..15` + `d<ngày>_callout`)** và chờ người dùng gửi thư mục ảnh (`<thu_muc_anh>`).
2. Dựng video bằng `build_video.py` (luôn dùng `--exact-name` với tên ngắn gọn `Ngay <NN> - Video Dai` và `Ngay <NN> - TikTok Ngan` để dễ nhận diện ngay trong thư mục `output/`):
   ```powershell
   # Bản Full (~2:37 — YouTube Shorts, Facebook Reels & Ngày Full TikTok)
   python .agents/skills/video-phat-giao-triet-ly/scripts/build_video.py _work_tmp/<slug>/project.json --asset-dir "<thu_muc_anh>" --exact-name --name "Ngay 01 - Video Dai"
   # Bản Teaser TikTok (~1:05 — Ngày cắt đoạn kéo traffic sang YouTube/Reels/Bio)
   python .agents/skills/video-phat-giao-triet-ly/scripts/build_video.py _work_tmp/<slug>/project.json --asset-dir "<thu_muc_anh>" --tiktok-teaser --exact-name --name "Ngay 02 - TikTok Ngan"
   ```
3. **QC Thành Phẩm & Xóa Sạch 100% File Tạm**: Kiểm tra Pha 1 (`0–7s`), Pha 2 (`7s+`), cảnh `d<ngày>_callout`, xác nhận 0 logo Gemini, giọng `tran-thanh` `-14.0 LUFS`; xóa sạch 100% `_work_tmp/` & tệp QC tạm — chỉ giữ đúng 1 file `.mp4` mỗi thư mục xuất.
4. **BẮT BUỘC Gửi Kèm Bộ Đăng Đa Nền Tảng Đầy Đủ 5 Mục Sau Mỗi Video (Copy 1 Click)**:
   1. **Title chuẩn**:
      - YouTube Shorts & Facebook Reels: `<Tiêu đề ngắn gọn> | Tamyen360`
      - TikTok: `<Tiêu đề ngắn gọn>`
   2. **Khối Mô tả + Link xuống từng dòng + Đúng 7 Hashtag GOM CHUNG 1 Ô COPY DUY NHẤT** (tuyệt đối KHÔNG nối ngang link bằng dấu `|`, luôn có `#Tamyen360` và tách riêng bản TikTok Teaser vs bản Full YouTube/Facebook):
      ```text
      <1–2 câu mô tả ngắn chạm tâm lý> 🌿

      🌿 Góc An Yên & ủng hộ động lực cho đội ngũ Tamyen360: https://beacons.ai/tamyen360
      ▶️ YouTube: https://www.youtube.com/@tamyen360
      📘 Facebook: https://www.facebook.com/tamyen360
      🎵 TikTok: https://www.tiktok.com/@tamyen360

      #Tamyen360 #<tag2> #<tag3> #<tag4> #<tag5> #<tag6> #<tag7>
      ```
   3. **1 Sản phẩm Affiliate gợi ý duy nhất** (ưu tiên hàng đầu **Sách chữa lành / Tâm lý / Phật học bản quyền bán chạy trên Shopee Mall**, ghi rõ tên sách + tác giả + NXB để người dùng lấy link Shopee/Lazada gắn Bio — **KHÔNG gắn giỏ vàng TikTok Shop trực tiếp**).
   4. **1 Bình luận ghim (Pinned Comment) thuần tương tác cho kênh**: chuẩn xưng hô `mình / Tamyen360 — bạn / cả nhà` (`25–48 tuổi`), **TUYỆT ĐỐI KHÔNG kêu gọi mua hàng hay nhắc sản phẩm affiliate** — chỉ hỏi cảm nhận, khơi gợi bình luận, hỏi chủ đề tập tiếp theo, xin góp ý giọng đọc và mời theo dõi kênh / ghé Bio nghe bản đầy đủ (với bản TikTok Ngắn).
