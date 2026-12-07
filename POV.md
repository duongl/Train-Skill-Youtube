# Phân Tích Chuyên Sâu Video: Ngách Phim Hoạt Hình 3D POV Tương Tác

- **Nguồn phân tích**: [Claude Code + YouTube = Ngách Phim POV Triệu View (Free Plugin + Full Quy Trình)](https://youtu.be/-tNKrcD-Nj4) — Kênh **H2Dev** (21 phút 42 giây)
- **Kênh tham chiếu (đối thủ) trong video**:
  - **Bạn Chọn Gì?** (`@banchonj3d`): *"Bà tôi là quỷ | POV (Trọn bộ)"* (420K views / 4 ngày, 5:50, 6 phần), *"Cả lớp bảo bạn thân tôi chưa từng tồn tại"* (28K views / 5 ngày, 11:21).
  - **Kiro Film**: *"POV: Phim ngắn LŨ ĐÊM trọn bộ 5 tập | Nước lên tới mái, Khoa có về được?"* (157K views / 3 ngày, 11:03).
- **Mục tiêu tài liệu**: Bóc tách toàn bộ công thức nội dung, thẩm mỹ 3D, kiến trúc kỹ thuật, quy trình sản xuất và bộ tiêu chuẩn kiểm duyệt (QC) để đóng gói thành **2 Antigravity Skills** sẵn dùng trong workspace (`.agents/skills/kich-ban-pov` và `.agents/skills/lam-video-pov`).

---

## 1. Công Thức Nội Dung & Chiến Lược Kênh

### 1.1. Bản chất ngách ("Phim POV Tương Tác Nhiều Phần")
- **Góc nhìn thứ nhất (First-Person POV)**: Người xem nhập vai hoàn toàn vào nhân vật chính (nhìn qua đôi mắt nhân vật, thấy đôi tay, điện thoại, đèn pin trước mặt).
- **Cơ chế tương tác giữ chân & kéo bình luận**:
  - Mỗi series mặc định gồm **6 phần**, mỗi phần dài **50–80 giây** (13–18 khối thoại, khoảng 130–180 từ tiếng Việt).
  - Cuối mỗi phần luôn cắt ở đỉnh điểm căng thẳng (cliffhanger) và hiện **Thẻ lựa chọn 2 phương án** (`PHẦN X • BẠN CHỌN GÌ?` — Nút Xanh lá vs Nút Đỏ + đồng hồ đếm ngược 3 giây).
  - Khán giả bình luận lựa chọn để quyết định diễn biến phần sau.
  - Phần `N` (từ phần 2 trở đi) mở đầu bằng **6 giây tương tác**:
    1. **5 bình luận người xem** bay nổi trên nền mờ tối (`Người xem bình luận`).
    2. **Thẻ kết quả bình chọn**: `"Phần X đi theo"` + thanh tiến trình xanh/đỏ kèm tỉ lệ `%` (ví dụ `32%` vs `68%`).
    3. **Nhãn xác nhận** ở đầu cảnh 1: `BẠN ĐÃ CHỌN` + tên phương án thắng.
- **Chiến lược nhân bản đa nền tảng (Shorts → Long-form)**:
  - **Giai đoạn 1**: Đăng lẻ từng phần 1–6 (đăng dọc `9:16` lên YouTube Shorts, TikTok, Facebook Reels hoặc `16:9` từng phần) để thu comment bình chọn và ăn đề xuất ngắn.
  - **Giai đoạn 2**: Sau khi đủ 6 phần, dùng chế độ **Ghép Trọn Bộ** nối thành video dài `16:9` (6–12 phút) có chia chương YouTube (`Phần 1 - ...`, `Phần 2 - ...`), tự động loại bỏ đoạn 6 giây bình chọn lặp giữa các tập.

### 1.2. Các mô-típ kịch bản dễ nổ view nhất
| Nhóm mô-típ | Công thức cốt lõi | Ví dụ tiêu biểu | Độ mạnh |
| :--- | :--- | :--- | :---: |
| **Người thân bị giả (Doppelgänger)** | Người thân nhắn tin/gọi điện xác nhận đang ở xa, nhưng ngoài cửa lại có người giống hệt gọi mở cửa kèm chi tiết sai lệch nhỏ. | *Bà tôi là quỷ*, *Bố Về Sớm*, *Anh Về Phép*, *Đừng Thưa Ngoại*, *Em Không Có Bóng* | ★★★ |
| **Giả người thân + Thảm họa** | Kết hợp bối cảnh sinh tồn (cháy chung cư mini, lũ miền Trung) với thực thể giả mạo dụ nạn nhân đi vào chỗ chết. | *Lũ Đêm*, *Tầng Năm Cháy*, *Nước Lên Bậc Bảy* | ★★★ |
| **Tâm linh đời thường (Trường học / Bệnh viện)** | Không gian quen thuộc ban đêm + quy luật kỳ quái + mất điện. | *Cả lớp bảo bạn thân tôi chưa từng tồn tại*, *Giường Số Bốn*, *Trực Nhật Một Mình* | ★★ |

### 1.3. Quy tắc viết cốt truyện nhiều phần (`00-SERIES`)
- **Luật của thực thể (Monster Rules)**: Phải thiết lập luật rõ ngay trong hồ sơ series (ví dụ: *"kẻ giả không tự vào nhà được, phải có người trong nhà mời"*, *"bố thật luôn bấm còi 2 tiếng ở đầu ngõ, kẻ giả không bao giờ bấm"*).
- **Gieo manh mối sớm, lật kèo muộn**: Gieo chi tiết nhỏ ở Phần 1 (chùm chìa khóa hình con cá còn ướt, thói quen bấm còi), dùng nó làm chìa khóa lật mặt ở Phần 3 và giải nút ở Phần 5–6.
- **Màu sắc vùng miền chân thực**: Ghi rõ vùng (Bắc / Trung / Nam) để chọn từ vựng, giọng đọc và chi tiết bối cảnh (nhà ống Hà Nội, xe Wave, Pháp Vân, cửa cuốn, gác xép mái tôn, nhà quê gốc đa bờ sông...).

---

## 2. Phân Tích Thẩm Mỹ Hình Ảnh & Kiến Trúc 3D (100% Code Three.js)

Điểm đột phá nhất của quy trình trong video là **không dùng AI video generator rời rạc** (vốn hay vỡ nhân vật và tốn tiền render), mà dựng **100% bằng code Three.js (WebGL)** kết hợp headless render + FFmpeg:

### 2.1. Ngôn ngữ thị giác đặc trưng ("Toon viền đen + Mắt cá + Tay POV")
1. **Shader hoạt hình 3D viền đen (`Toon + Outline`)**:
   - Vật liệu `MeshToonMaterial` phân mảng sáng tối rõ ràng (3–4 nấc).
   - Viền đen đậm quanh toàn bộ vật thể và nhân vật (kỹ thuật inverted-hull `BackSide` hoặc edge outline) tạo cảm giác hoạt hình 3D giống *Bạn Chọn Gì?*.
2. **Ống kính mắt cá góc rộng (`Fisheye POV Camera`)**:
   - Góc nhìn rộng (`FOV 80°–95°`) kèm méo cầu nhẹ (barrel distortion post-processing) tạo cảm giác ngột ngạt, chân thực như camera gắn đầu.
3. **Đôi tay POV & Đạo cụ cố định dưới khung hình**:
   - Mặc định: tay áo xanh navy cổ tay đỏ (có thể tùy biến theo nhận diện kênh).
   - **Tay trái**: cầm đèn pin (tạo chùm sáng `SpotLight` hình tròn rõ nét quét trong bóng tối) hoặc cầm đồ vật (chùm chìa khóa).
   - **Tay phải**: cầm điện thoại hiển thị giờ thật (`22:10` → `22:14`), bong bóng tin nhắn thật (`"Tắc ở Pháp Vân con à..."`), hoặc màn hình cuộc gọi đến.
4. **Nhân vật 3D tối giản nhưng giàu biểu cảm kinh dị**:
   - Hình khối đơn giản (đầu tròn, mắt bầu dục to viền đen, thân hình trụ/viên nang).
   - Khi biến dạng kinh dị: **đôi mắt chuyển ánh tím phát sáng**, cổ vươn dài bất thường, bóng đen đổ dài lên tường, lao sát vào ống kính.
5. **Thư viện 16 bối cảnh Việt Nam đặc trưng**:
   - Nội thất nhà phố/nhà ống: `nha_t1` (cửa cuốn, gạch men caro, xe Wave đỏ, quạt cây, lịch đỏ `"14 THỨ BẢY"`), `phong_ngu` (giường gỗ, quạt trần xanh ngọc, tủ nâu, cửa sổ song sắt có mưa rơi), `cau_thang`, `gac_xep` (nắp sàn gỗ, cửa sổ lưới sắt), `bep`, `nha_ve_sinh`.
   - Ngoại cảnh & công cộng: `ngo`, `mai_ton`, `nha_que`, `goc_da`, `bo_song`, `hanh_lang`, `chung_cu`, `benh_vien`, `lop_hoc`, `san_truong`.

### 2.2. Hệ thống HUD, Phụ đề & Thumbnail
- **HUD góc trên trái**:
  - Dòng 1: Đồng hồ + phần trăm pin điện thoại giảm dần qua từng cảnh/tập (`22:10 🔋41%` → `22:14 🔋9%`) để tăng áp lực thời gian.
  - Dòng 2: Viên thuốc nền đen mờ + chấm đỏ + tên vị trí chữ in hoa (`● TẦNG 2 • PHÒNG NGỦ`, `● TẦNG 1 • PHÒNG KHÁCH`, `● GÁC XÉP`).
  - Thẻ giới thiệu đầu Phần 1 (3 giây đầu): Tên phim + giờ / Địa điểm / Tên & tuổi nhân vật chính.
- **Phụ đề (Subtitles)**:
  - Căn giữa dưới, font không chân đậm hơi nghiêng, chữ trắng viền đen dày (nổi bật trên mọi nền tối/sáng, đọc tốt cả `16:9` lẫn `9:16`).
- **Thumbnail (2 phương án)**:
  - *Phương án 1 (tự động từ 3D)*: Lấy khung hình cao trào nhất (kẻ giả mắt tím ngồi sau khe cửa cuốn / cổ vươn dài), chèn 2–4 từ khóa cực lớn, chữ trắng viền đen dày, **1 từ nhấn màu vàng rực** (`ĐỪNG `**`MỞ`**` CỬA`, `BỐ `**`THẬT`**` À?`).
  - *Phương án 2 (AI nâng cao)*: Xuất sẵn prompt tối ưu trong `04-THUMB-<slug>-tX.txt` để tạo ảnh trên Google Flow / AI image rồi ghép chữ chuẩn kênh lên.

---

## 3. Quy Trình Sản Xuất 2 Skill & Hợp Đồng Dữ Liệu (File Contract)

### 3.1. Kiến trúc 2 giai đoạn
```mermaid
flowchart LR
    A["/kich-ban-pov"] --> B["15 file kịch bản + voice + storyboard + prompt thumb"]
    B --> C["Tạo giọng đọc TTS (ElevenLabs / H2 Dgt / thủ công)"]
    C --> D["/lam-video-pov"]
    D --> E["Dựng Contact Sheet + Video Xem Trước (25s)"]
    E --> F{"Kiểm tra lỗi 3D?"}
    F -- "Có lỗi vị trí / góc máy / đèn" --> G["Sửa đúng shot lỗi & xuất dải kiểm tra"]
    G --> F
    F -- "Đạt yêu cầu" --> H["Xuất 1080p + Mix -14 LUFS + Thumbnail + QC"]
    H --> I["Đăng lẻ từng phần → Thu vote → Phần tiếp theo"]
    I --> J["Ghép Trọn Bộ 6 phần (16:9)"]
```

### 3.2. Bộ 15 file chuẩn đầu ra của Skill Kịch Bản (`kich-ban-pov`)
1. `00-SERIES-<slug>.md`: Hồ sơ toàn series (6 phần, quy luật thực thể, nhân vật, bối cảnh, nút thắt).
2. `01-SCRIPT-<slug>-tX.txt`: Kịch bản đầy đủ tập `X` (hội thoại + hành động + góc nhìn POV).
3. `02-GIONG-<slug>.txt`: Bảng phân vai giọng đọc (ID nhân vật, độ tuổi, vùng miền, sắc thái; lưu ý vai giả dùng chung tông giọng người thật hoặc biến tấu nhẹ).
4. `02-VOICE-<slug>-tX.txt`: Danh sách toàn bộ khối thoại chuẩn.
5. `02-VOICE-DGT-<slug>-tX.txt`: File đánh số dòng theo nhân vật cho tool TTS hàng loạt (xuất `1.mp3..N.mp3`).
6. `02-VOICE-MAP-<slug>-tX.txt`: Bảng ánh xạ số dòng ↔ mã khối `V001..V###` ↔ nhân vật.
7. `02-VOICE-TRON-<slug>-tX-<NHANVAT>.txt`: Các file tách riêng theo từng nhân vật (`CHINH`, `EM`, `BO`, `QUY`, `KICHBAN`) cho người dùng tự tạo voice bằng bất kỳ công cụ nào (`V001.mp3..V###.mp3`).
8. `03-HINH-<slug>-tX.md`: Kế hoạch hình ảnh chi tiết từng shot (`s001..s025`: bối cảnh, góc máy, vị trí nhân vật, đạo cụ tay POV, ánh sáng, chuyển động).
9. `04-THUMB-<slug>-tX.txt`: Thiết kế thumbnail (text chính, từ tô vàng, bố cục + prompt tạo ảnh AI).
10. `05-TIEU-DE-<slug>-tX.txt`: Tiêu đề YouTube/Shorts, mô tả, hashtag, bình luận ghim để khán giả bình chọn.
11. `PAUSE-<slug>-tX.txt`: Bản đồ khoảng lặng kịch tính giữa các câu thoại (ví dụ: `V002:3.0,V003:2.0,V004:3.0...`).

### 3.3. Tiêu chuẩn Âm thanh & Kiểm duyệt Chất lượng (QC Gate)
- **Âm lượng chuẩn YouTube**: Chuẩn hóa `-14 LUFS` (`loudnorm=I=-14:TP=-1.5:LRA=11`).
- **Âm thanh nền & Tiếng động (SFX)**:
  - Nền mưa đêm + âm drone kinh dị tần số thấp.
  - SFX đồng bộ đúng beat trong `PAUSE`: tiếng xe máy Wave, tiếng gõ cửa, tiếng bước chân cầu thang, tiếng chuông/tin nhắn điện thoại, tiếng chùm chìa khóa, tiếng stinger/riser lúc hù dọa.
- **Vòng lặp Xem Trước & Sửa Lỗi (Bắt buộc trước khi render 1080p)**:
  - Luôn xuất **ảnh tổng hợp tất cả các shot (Contact Sheet)** có ghi mã shot (`s001`, `s002`...) + thời điểm + lời thoại, kèm video xem trước nhanh.
  - Các lỗi 3D thường gặp cần kiểm tra ngay ở bước Preview (rút trực tiếp từ thực chiến trong video):
    1. **Nhân vật đặt lệch vị trí nội thất** (ví dụ: em bé nằm trên giường nhưng đầu lệch khỏi gối chạm thành giường).
    2. **Camera đặt quá cao** trong phòng trần thấp / gác xép → phải hạ đúng tầm mắt người (`~1.55m` đứng, `~0.9m` ngồi/cúi).
    3. **Đèn pin quá gắt gây lóa trắng mặt nhân vật** → phải giảm cường độ/góc chiếu hoặc chuyển sang ánh sáng dịu gần mặt.
    4. **Khớp đạo cụ với bối cảnh** (ví dụ: nếu nhà không có ô thoáng trên cửa cuốn thì đổi sang cửa cuốn tự kéo hé lên thay vì làm xuyên tường).
    5. **Trùng đoạn 6 giây mở đầu khi ghép trọn bộ** → khi nối nhiều tập phải cắt đoạn 6s comment/poll đã chèn sẵn ở đầu tập lẻ nếu bộ ghép tự sinh thẻ chuyển tập.
