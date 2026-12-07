# Phân Tích Chuyên Sâu: Repo `xikhar/papercraft` & Video Output Sử Thi Odyssey (3D Pop-up Papercraft)

- **Kho mã nguồn**: [https://github.com/xikhar/papercraft](https://github.com/xikhar/papercraft) (đã clone tại `tools/papercraft` và đóng gói thành skill `.agents/skills/papercraft/`)
- **Video mẫu phân tích**: `C:\Users\ASUS\Downloads\FDown.vn_Tai_video_Facebook_720p (HD)_9197.mp4`
- **Thông số kỹ thuật đo được**: `1280×720` @ `30 fps` (`H.264 + AAC`), thời lượng **`59.70 giây`**, độ ồn chuẩn **`-14.0 LUFS`** (`LRA: 9.3 LU`).

---

## 1. Phân Tích Video Output Thực Tế (*The Odyssey — Pop-up Papercraft 60s*)

Video mẫu chứng minh khả năng dựng phim điện ảnh **100% bằng code Three.js theo phong cách sách nổi / mô hình giấy cắt dán thủ công (Origami + Pop-up Cardstock)** — hoàn toàn **không phụ đề, không chữ thừa**, kể trọn sử thi Odyssey trong 60 giây qua 8 trường đoạn cắt cảnh mượt mà:

### 1.1. Nhịp dựng 8 trường đoạn & Bảng màu ánh sáng biến đổi liên tục
| Mốc thời gian | Phân đoạn | Bảng màu & Ánh sáng | Cấu trúc giấy 3D nổi bật |
| :--- | :--- | :--- | :--- |
| `0:00–0:08` | **Ngựa thành Troy & thành bốc cháy** | Đêm xanh lam chàm (`indigo`) + lửa giấy vàng cam phát sáng | Thân ngựa hộp giấy gập (`boxFold`) in vân gỗ, bánh xe nan hoa giấy, **cửa bụng gập bản lề hạ xuống** thả các chiến binh khiên tròn màu xanh leo thang ra ngoài |
| `0:08–0:16` | **Căng buồm rời Troy ra biển Aegean** | Ban ngày nắng sáng, biển xanh in họa tiết sóng cổ | Thuyền chiến Trireme vỏ gập cong, buồm vải giấy in hình chim cú Athena, khói xoắn ốc tiền cảnh làm mờ tạo độ sâu macro |
| `0:16–0:27` | **Hang động Cyclops Polyphemus & trốn dưới đàn cừu** | Tím hang đá mát lạnh tương phản lửa trại cam rực | **Đầu Cyclops đắp phù điêu giấy nhiều tầng (`extrudedLayerStack`)**, râu xoăn cắt lớp, mắt 1 tròng đỏ bùng tia sáng khi bị đâm cọc gỗ + cột khói xoắn ốc giấy xếp lớp |
| `0:27–0:33` | **Nàng tiên cá Sirens & Odysseus trói vào cột buồm** | Xanh ngọc nhạt + đá giấy xếp gấp Origami | Các nàng Siren thân chim cánh giấy bay trên ghềnh đá nhọn gấp tam giác; sóng âm/gió bằng dải giấy trắng uốn cong |
| `0:33–0:42` | **Quái vật biển Scylla & xoáy nước Charybdis** | Bão tố xám xanh lạnh + vệt mưa trắng rơi dọc | Scylla 6 đầu cổ gập khớp họa tiết xanh-tím; **Charybdis là hệ thống đĩa giấy tròn đồng tâm quay ngược chiều nhau** in họa tiết sóng trắng-chàm + sóng chữ V gập nổi bao quanh |
| `0:42–0:49` | **Âm phủ Hades gọi hồn Tiresias** | Tím huyền bí + vòng phép tròn phát sáng | Vòng tròn triệu hồi in trên nền giấy phẳng + hàng chục **linh hồn cắt giấy trắng mờ** vây quanh + cột khói hồn xoắn nổi |
| `0:49–0:55` | **Đại sảnh cung điện Ithaca & bắn tên xuyên 12 lưỡi rìu** | Vàng hổ phách ấm cúng ánh đuốc | Tường nội thất gập hộp in tranh gốm Hy Lạp đỏ-đen, 12 lưỡi rìu cắm hàng thẳng, **mũi tên vàng bay xuyên thẳng từng vòng rìu** kèm hạt sao giấy lấp lánh |
| `0:55–0:59` | **Đoàn tụ Penelope bên khung cửi** | Nắng vàng ấm áp, hài hòa | Khung cửi giấy, lửa ấm, đàn **chim bồ câu giấy trắng bay lên** khép màn |

### 1.2. Bí quyết khiến khung hình trông như "mô hình giấy thật được quay phim" (Chứ không phải 3D nhựa)
1. **Chất liệu giấy lì hoàn toàn (`Dead Matte`)**: Không bóng loáng, không phản chiếu nhựa; mọi tấm giấy đều có **độ dày thật (`1.5–3%` chiều cao nhân vật)**, **mép cắt viền nâu sẫm mỏng (`1.5–2.5 px`)** kèm **viền sáng nhạt chỉ ở cạnh đón sáng** (không bao giờ có viền trắng đều 4 phía kiểu sticker).
2. **Mỗi mảnh là một tác phẩm cắt dán nhiều lớp (Layered Collage Print)**: Bề mặt không bao giờ tô phẳng đơn điệu — luôn gồm 3–5 tông mực xếp lớp, mỗi lớp có bóng đổ ấm rất mảnh xuống lớp dưới (như mặt Cyclops, mái ngói, khiên lính, tranh tường cung điện).
3. **Ống kính Macro Tilt-Shift nhìn chếch từ trên xuống (`40°–55°`, `FOV 24°–32°`)**:
   - Mặt đất giấy in họa tiết trải kín **tràn qua cả 4 mép khung hình** (tuyệt đối không hở chân trời, không lộ mép bàn).
   - Một **dải lấy nét sắc nét ở giữa (~38–45% khung hình)**, phần trên và dưới mờ dần thành bokeh macro (`12–18px`). Đặt các vật thể lớn mờ (cột khói, đỉnh đá, tường gần) chạm mép dưới để tăng cảm giác thu nhỏ (miniature scale).
4. **Đổ bóng mềm mang màu của thế giới**: Không bao giờ đổ bóng xám/đen chết — bóng có sắc tím chàm ở hang/đêm, xanh ngọc trên biển, nâu hổ phách ấm ở cung điện.
5. **Chuyển động xoay theo nếp gấp (Hinge Spring Physics)**: Mọi chi tiết dựng lên bằng cách xoay quanh bản lề nếp gấp với độ nảy quá đà `8–15%` rồi rung tắt sau `~1 giây`; không phóng to/mờ hiện (no scale/fade pop-in).
6. **Âm thanh điện ảnh + Foley giấy ấm (`-14.0 LUFS`)**: Nhạc nền giao hưởng + bộ gõ taiko dẫn dắt cảm xúc, tiếng giấy sột soạt/lật bản lề đặt nhỏ hơn nhạc `16–20 dB` và giữ **> 80% năng lượng dưới 1.5 kHz** (ấm tai, không bao giờ chói).

---

## 2. Kiến Trúc Bộ Công Cụ Trong Repo `xikhar/papercraft`

Đã tích hợp đầy đủ vào `.agents/skills/papercraft/`:
- **6 thư viện JS lõi (`assets/lib/`)**:
  - `paperkit-2d.js`: Sinh bề mặt giấy có sợi, đường cắt, xếp lớp in (`P.layer`, `P.parts`, `drawnPiece`, `P.marks`, `P.rim`) và kiểm tra viền cắt (`validateOutline`).
  - `paperkit-3d.js`: Vật liệu giấy Three.js lì chuẩn, thẻ giấy có độ dày, `crossCard` (cây/vật tròn đan chéo 90°), `fanCard`, `boxFold`, `prismFold`, `extrudedLayerStack` (phù điêu nhiều tầng như mặt Cyclops), `imageCard`, `hinge`, bóng mềm PCSS, ống kính macro tilt-shift.
  - `paper-motion.js`: Lò xo nếp gấp (`FlapSpring`), đung đưa gió (`windSway`), đồng hồ cố định (`FixedClock`), điều khiển camera điện ảnh (`glideSchedule`, `polarCameraPos`), kiểm tra không dịch chuyển giật (`checkContinuity`).
  - `paper-life.js`: Mưa, tuyết, lá bay, tàn lửa, chim/bồ câu giấy, khói cuộn, bóng mây, sinh vật sống động.
  - `paper-sound.js` & `paper-music.js`: Foley giấy ấm (không chói tai) + nhạc piano đệm nỉ/đàn hạc/chuông xuất WAV offline.
- **Template 3D & 2D (`assets/templates/popup-3d/`, `popup-2d/`)**: Khung dựng sẵn `harness.js` (hỗ trợ dựng phim không cần hero với `autoOpen: false`, `H.cue`, `H.fold`, `H.setCameraController`, `H.mixMood`).
- **Bộ script tự động hóa (`scripts/`)**:
  - `capture.py`: Quay video 16:9 / 9:16 / 4K bằng GPU WebCodecs H.264 (đã vá hỗ trợ tự nhận **Microsoft Edge `msedge`** trên Windows + hiệu chuẩn dải màu tránh lệch đen + trộn audio & chuẩn hóa LUFS).
  - `measure.py`: Chấm điểm tự động chỉ số quang học (độ sáng, bão hòa, tỉ lệ dải nét `focusHeight`, độ trống `barePct`, tỉ lệ cháy sáng `< 1%`).
  - `ab_sheet.py`: Ghép ảnh đối chiếu A/B để tinh chỉnh từng vòng.
  - `extract_cutouts.py` & `paper_textures.py`: Tách phông xanh & sinh texture giấy.

---

## 3. Bản Nâng Cấp Đào Tạo Điện Ảnh v2.0 (Hollywood / Pixar / Ghibli / Shinkai / Donghua & Sử Việt Nam)

Đã nâng cấp sâu toàn diện bộ skill `PAPERCRAFT` (áp dụng tự động cho mọi dự án tương lai mà không cần nhắc lại):

1. **Giáo trình Đạo diễn & Mỹ thuật Sử Việt (`references/`)**:
   - `cinematic-directing-mastery.md`: Quy tắc khóa khớp hình–tiếng 100% theo dòng/cụm từ (`voice_timeline.json`), tốc độ dựng thích ứng câu ngắn/dài, 8 góc máy điện ảnh 3D dọc & tâm lý, chuẩn mật độ làng quê/lò rèn/chiến trường sống động, chuẩn tạo hình nhân vật & đồ vật đa lớp.
   - `vietnamese-heritage-bible.md`: Bách khoa trang phục, kiến trúc, binh khí, chiến thuật chống ngoại xâm & cổ tích Việt Nam chuẩn xác qua từng thời kỳ (Đông Sơn – Hùng Vương, Hai Bà Trưng – Bà Triệu, Ngô Quyền Bạch Đằng, Nhà Lý – Như Nguyệt, Nhà Trần – 3 lần chống Nguyên Mông, Hậu Lê – Lam Sơn, Tây Sơn – Quang Trung, Tứ Bất Tử & Cổ tích Việt Nam).
2. **3 Thư viện Sản Xuất Chuyên Sâu mới (`assets/lib/`)**:
   - **`paper-camera-3d.js`**: Hệ thống đồng bộ 1-1 (`buildVoiceSyncedShots`, `phraseTime`, `findPhraseTime`) + giàn camera 3D tự do góc ngẩng/cúi từ **`-84°` (ngước nhìn trời / ếch ngồi đáy giếng `wellLookup`)** tới **`+89°` (cúi nhìn vực sâu / giếng / hố / biển `lookdown`)**, quét dọc `tiltUp`/`tiltDown`, góc nghiêng `dutch` và `rackFocus`.
   - **`paper-sky-dome.js`**: Vòm trời giấy lì 360° (`createPaperSkyDome`) với mây tầng Ghibli/Shinkai, tia nắng god-rays, sao/trăng ban đêm + thành giếng đá rêu 3D (`createWellShaft`) + vực/hố nhiều tầng giấy (`createAbyssPit`).
   - **`paper-vn-art.js`**: Thư viện nhân vật & vật thể Việt Nam chi tiết cao `12–18` lớp cắt/mực (em bé tóc trái đào má hồng yếm đào, tráng sĩ giáp vảy cá mũ trụ áo choàng, nông dân gánh lúa/cụ già búi tóc bạc, thương tua rua đỏ, kiếm rồng, giá giáp sắt, cây đa rễ phụ 20+ tán lá, trâu sừng cong, ếch đáy giếng, lửa 3 tầng, vật thể bay trên không).
