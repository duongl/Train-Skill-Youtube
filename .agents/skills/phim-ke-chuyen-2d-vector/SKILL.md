---
name: phim-ke-chuyen-2d-vector
description: >-
  Use this skill when the user wants to plan, script, narrate with OmniVoice
  (strictly separate voice-only stem without SFX), and render a 2D flat-vector
  cinematic storytelling animation video (similar to HCN Studio or
  OverSimplified) across ANY genre: mythology & game lore, Vietnamese & world
  folktales, urban legends, Chinese jiangshi & Taiwanese/Asian ghost stories,
  real-life true-crime investigations, or history/biography — complete with
  modular rigged characters, full facial micro-expressions, viseme lip-sync,
  dashed blueprint/evidence-board callouts, 4-layer atmospheric fog, 5 dissolve
  FX, combat/skill VFX, DOF blur, rim lighting, cinematic dark fades, strictly
  MP4-only export into output/<Ten-Phim>/, and automatic temp cleanup.
---

# Phim Kể Chuyện Hoạt Hình 2D Vector Đa Chủ Đề (`phim-ke-chuyen-2d-vector`)

Skill này xây dựng trọn quy trình sản xuất video kể chuyện hoạt hình **2D Vector điện ảnh** (phong cách HCN Studio / OverSimplified nâng cấp ánh sáng, DOF & VFX) cho **mọi thể loại**: Thần thoại & Game Lore, Cổ tích Việt Nam & Thế giới, Truyền thuyết đô thị, Ma cương thi Trung Quốc / Ma Đài Loan, Vụ án có thật (True Crime) và Lịch sử/Tiểu sử — dùng **OmniVoice** tạo giọng đọc tách riêng hoàn toàn khỏi SFX và xuất **chỉ duy nhất file `.mp4`** vào `output\<Ten-Phim>\`.

## Quy Tắc Xuất File & Dọn Bộ Nhớ (BẮT BUỘC TUYỆT ĐỐI)

- **Thư mục xuất duy nhất**: `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\<Ten-Phim>.mp4`.
- **CHỈ xuất đúng file `.mp4`** trong `output\<Ten-Phim>\` (không để lại `.wav`, `.json`, `.html`, `.txt`, thumbnail hay ảnh xem trước).
- **Tách riêng tuyệt đối giọng đọc & SFX**: `voice_only.wav` (OmniVoice) phải sạch 100%, dùng làm nguồn điều khiển **khớp miệng (lip-sync)**; `sfx_track.wav` và `bgm_track.wav` dựng thành track riêng và chỉ hòa trộn lúc mux `.mp4` cuối cùng.
- **Tối giản chữ — Kể chuyện bằng hình ảnh (Visual-First / No Unnecessary Text)**:
  - **KHÔNG chèn phụ đề cứng (No Subtitles)**, **KHÔNG gắn nhãn chữ tên nhân vật** (như mũi tên ghi tên `"Ra"`, `"Apophis"`), **KHÔNG ghi chú thích chữ dài dòng** trên sơ đồ (sơ đồ nút gạch chỉ dùng nét đứt & số `1, 2, 3` sáng lên đúng lúc giọng đọc nhắc tới), và **KHÔNG vẽ hộp chữ thay cho hình minh họa** (ví dụ thay vì ô chữ `"12 giờ địa ngục"`, hãy vẽ trực tiếp cổng đá địa ngục, đồng hồ 12 khắc và dòng sông tối).
  - **Ngoại lệ duy nhất (Chữ thuộc bối cảnh — Diegetic Text)**: Chỉ viết chữ khi nó thực sự là một phần của vật thể trong thế giới câu chuyện (phép toán `2+2=?` trên bảng đen, biển báo đường/ga tàu, đồng hồ số, dòng tiêu đề trên tờ báo/hồ sơ vụ án...).
- **Bối cảnh địa điểm thật giàu chi tiết & Chung khung cảnh (No Empty Backdrops + Ensemble Staging)**:
  - **KHÔNG để khung hình trống trải trên nền đơn sắc/chói lóa** (nền giấy da chỉ dùng ngắn khi thật sự cần bản đồ/sơ đồ và vẫn phải giàu chi tiết địa hình). Mọi cảnh kể chuyện phải đặt nhân vật vào **một địa điểm có thật/liên quan mật thiết** đủ 3 tầng tiền–trung–hậu cảnh (ví dụ: đại sảnh đền Karnak có cột chạm khắc, cây cọ, kim tự tháp, sông Nile; sân đình cây đa lũy tre; đường phố/phòng thẩm vấn có đồ đạc thật...).
  - **Nhân vật liên quan phải xuất hiện CHUNG khung cảnh**: Bất cứ khi nào lời kể nhắc tới người dân, đồng đội, đối thủ, gia đình hay nhân chứng, phải đưa họ vào **cùng bối cảnh** và có tương tác (nhìn nhau, quỳ bái, trò chuyện, sát cánh chiến đấu) thay vì để 1 nhân vật đứng cô độc.
- **Mỹ thuật 2D mềm mại pha 2.5D nhẹ**: Nét vẽ 2D mềm có chuyển sắc ánh sáng dịu, bầu trời có mây trôi, mặt nước sóng & phản quang động, vật thể phát sáng có Glow lan tỏa, nhân vật cử động đầy đủ tay 2 khớp + đầu xoay trái/phải/lên/xuống + mí mắt biểu cảm, và chỉ dùng màu u ám khi bối cảnh thực sự tối (địa ngục, rừng sâu, đêm kinh dị).
- **Xóa sạch toàn bộ tài nguyên tạm (`_work_tmp\<Ten-Phim>\`)** ngay sau khi `.mp4` đạt QC để không đầy ổ cứng.

## Tài Liệu & Công Cụ Đi Kèm

- **Bộ 6 Preset Thể Loại Đa Chủ Đề** (Thần thoại, Cổ tích VN/Thế giới, Truyền thuyết đô thị, Ma cương thi Trung/Ma Đài Loan, Vụ án có thật True Crime, Lịch sử): [genre-presets.md](./references/genre-presets.md)
- Đặc tả nhân vật 2D, biểu cảm toàn khuôn mặt, lip-sync, nút gạch, DOF blur, ánh sáng & camera: [visual-rig-and-vfx-spec.md](./references/visual-rig-and-vfx-spec.md)
- Đặc tả chuyên sâu VFX (**tan biến hạt/tro/linh hồn/lửa tắt, sương mù 4 lớp, 8 bộ chiêu thức & mảnh vỡ hành động**): [vfx-dissolve-fog-combat-spec.md](./references/vfx-dissolve-fog-combat-spec.md)
- Thư viện VFX tất định 30fps tái sử dụng trực tiếp (kèm `GENRE_PRESETS`, bảng manh mối chỉ đỏ & bùa chú phát sáng): [vfx-library.js](./resources/vfx-library.js)
- Đặc tả cấu trúc kịch bản kể chuyện, nhịp nghỉ, cắt cảnh minh họa hành động & tách lớp âm thanh: [storytelling-and-audio-spec.md](./references/storytelling-and-audio-spec.md)
- Engine 2D SVG/Canvas mẫu sẵn chạy: [story2d-engine-template.html](./resources/story2d-engine-template.html)
- **Script dựng SFX dịu tai chống chói (ưu tiên Foley thật từ `assets/sfx/` + lọc cắt dải chói `1.2–3.5kHz`)**: [build_sfx_track.py](./scripts/build_sfx_track.py)
- **Script giọng đọc MẶC ĐỊNH CHÍNH THỨC (`vi-VN-NamMinhNeural` + Broadcast EQ, đã chốt dùng cho mọi video sau này)**: [narrate_default_voice.py](./scripts/narrate_default_voice.py)
- Script cài đặt môi trường ảo GPU CUDA cho `tools/OmniVoice` (tùy chọn khi muốn clone giọng riêng): [setup_omnivoice_gpu.ps1](./scripts/setup_omnivoice_gpu.ps1)
- Script đọc kịch bản bằng OmniVoice (tùy chọn): [narrate_omnivoice.py](./scripts/narrate_omnivoice.py)

## Quy Trình Thực Hiện

### Bước 1: Chọn Preset Thể Loại, viết kịch bản chia chương & phân cảnh hành động (vào `_work_tmp/<Ten-Phim>/`)
Đọc [genre-presets.md](./references/genre-presets.md) và [storytelling-and-audio-spec.md](./references/storytelling-and-audio-spec.md):
1. Xác định **Preset Thể Loại** phù hợp (`mythology-epic`, `folktale-world`, `urban-legend`, `asian-horror`, `true-crime`, hoặc `history-biography`) để khóa bảng màu, màu sương mù, màu Rim Light, tạo hình trang phục/đạo cụ, tốc độ giọng đọc và nguyên tắc an toàn YouTube (đặc biệt với `true-crime`: ẩn dụ hóa bạo lực bằng bóng đổ, vật chứng và sơ đồ hiện trường, không vẽ gore).
2. Xác định số chương, thời lượng mục tiêu (ví dụ 3–5 phút hoặc 10–20 phút).
3. Viết kịch bản theo nhịp kể chuyện cuốn hút, câu ngắn **7–11 từ/nhịp**, cài rõ:
   - `[HOOK]` câu hỏi mở đầu + câu chốt nghỉ `0.35s`.
   - `[PAUSE:0.35]` (nghỉ câu chốt), `[PAUSE:1.5]` (nghỉ chuyển chương mờ đen).
   - `[EXPR:anger|shock|smirk|calm|sad]` (biểu cảm khuôn mặt).
   - `[ACTION_FOCUS]` & `[INSERT]` (bắt buộc đổi cảnh + focus cận vào hành động/vật chứng cụ thể đang kể — ví dụ: đâm kiếm vào Ares, dán bùa lên trán cương thi, phóng cận vật chứng vụ án, mở niêu cơm thần).
   - `[BLUEPRINT]` (chuyển sang chế độ giấy da/hồ sơ mật kèm **nút gạch nét đứt** + số thứ tự `1, 2, 3`, sơ đồ hiện trường chỉ đỏ, hoặc trận đồ bát quái).
   - `[SFX:<tên_hiệu_ứng>]` (gắn độc lập cho track SFX, KHÔNG dính vào lời thoại).

### Bước 2: Tạo giọng đọc sạch (`voice_only.wav` + `voice_timeline.json`)
- **Kho giọng nói dùng chung (`voice/`)** — gọi bất kỳ giọng nhân vật nào đã lưu (như `nam-minh-mac-dinh`, `vui-ve`, ...) chỉ bằng 1 lệnh:
  ```powershell
  python voice\speak.py --list
  python voice\speak.py --voice <ten-nhan-vat> --script "_work_tmp/<Ten-Phim>/script.json" --out-dir "_work_tmp/<Ten-Phim>"
  ```
- **Giọng mặc định chính thức (`nam-minh-mac-dinh`)**: `edge-tts` — **`vi-VN-NamMinhNeural`**, tốc độ **`+6%`–`+8%`**, EQ ấm trầm (`145Hz +2.5dB`, `3400Hz +2.0dB`, `-15 LUFS`, sạch 100% không lẫn SFX).
- **Giọng clone bằng OmniVoice GPU** (ví dụ `vui-ve` và mọi giọng mới lưu trong `voice\<ten-nhan-vat>\`): tự động dùng `tools\OmniVoice\.venv` + `voice_prompt.pt` đã mã hóa sẵn để clone giọng thật zero-shot siêu nhanh.
- Kiểm tra đầu ra trong `_work_tmp/<Ten-Phim>/`:
  - `voice_only.wav`: giọng sạch, nén chặt `LRA ~3–4 LU`, không chứa bất kỳ SFX nào.
  - `voice_timeline.json`: chứa mốc `start/end` từng câu và mảng biên độ RMS 30fps để lái khuôn miệng nhân vật khớp chữ chính xác.

### Bước 3: Dựng lớp SFX riêng êm tai (`sfx_track.wav`) & Nhạc nền (`bgm_track.wav`)
- **Quy tắc chống chói tai (BẮT BUỘC)**:
  - **CẤM dùng sóng sin tần số cao (`800Hz–4kHz`) thô** gây cảm giác chói/bíp điện tử (đặc biệt ở tiếng đánh va chạm, tiếng phép thuật, tiếng bình minh).
  - Ưu tiên file Foley/SFX thu âm thật (CC0/royalty-free đặt trong `assets/sfx/`), hoặc dùng [build_sfx_track.py](./scripts/build_sfx_track.py) đã cài sẵn bộ lọc **Anti-Harshness** (`lowpass=4800Hz`, cắt `-3.5dB` tại `1.2kHz` và `-5.5dB` tại `2.4kHz`, limiter `-6dB`).
  - Khi trộn cuối cùng, giữ mức SFX dịu vừa phải (`volume=0.35`, **thấp hơn giọng đọc `-10 đến -14 dB`**) và nén nhỏ nhạc nền (`bgm_track.wav`, `volume=0.15`) có sidechain ducking dưới giọng đọc để tổng thể nghe ấm, sang và không bao giờ đau tai.

### Bước 4: Lập trình phim 2D Vector (SVG/Canvas) từ template & `vfx-library.js`
Đọc [visual-rig-and-vfx-spec.md](./references/visual-rig-and-vfx-spec.md) cùng [vfx-dissolve-fog-combat-spec.md](./references/vfx-dissolve-fog-combat-spec.md), copy [vfx-library.js](./resources/vfx-library.js) và dựng `_work_tmp/<Ten-Phim>/movie.html` dựa trên [story2d-engine-template.html](./resources/story2d-engine-template.html):
- Dựng đầy đủ rig nhân vật (đầu, thân, tay chân phân khớp, 5 bộ biểu cảm, chớp mắt tự động, liếc mắt theo mục tiêu, 6 dáng miệng lip-sync theo `voice_timeline.json`).
- Bắt buộc áp dụng **hệ thống sương mù đa lớp (3–4 tầng Parallax Fog + God-Rays)** cho các cảnh ngoại cảnh/chiến trường/đền thờ và **hiệu ứng tan biến đúng loại** (hạt bụi sáng, phủ tro, linh hồn, lửa tắt hóa khói) khi có tình tiết biến mất/hi sinh.
- Bắt buộc tuân thủ **đồng bộ hình–tiếng 100% theo từng câu/cụm từ `voice_timeline.json`** (không chia đều thời lượng), tăng mật độ đám đông/vật thể đúng như lời kể, kết hợp góc nhìn ngước trời / cúi vực sâu / Dutch tilt và đối chiếu chuẩn lịch sử – trang phục – kiến trúc tại [vietnamese-heritage-bible.md](../papercraft/references/vietnamese-heritage-bible.md) & [cinematic-directing-mastery.md](../papercraft/references/cinematic-directing-mastery.md).
- Mọi cảnh hành động & chiêu thức phải có đủ 3 pha (**tụ lực → bùng VFX chiêu thức + smear motion blur + impact flash + camera shake → dư chấn khói/mảnh vỡ**), xen kẽ **chế độ giấy da nút gạch nét đứt** và **chuyển cảnh mờ đen phim ảnh (Dip-to-Black / Match-Cut)**.

### Bước 5: Xem Trước & Sửa Lỗi (Trong `_work_tmp`)
- Chụp Contact Sheet các phân cảnh trọng tâm vào `_work_tmp/<Ten-Phim>/contact-sheet.jpg` và soi bằng `read_file`:
  - Kiểm tra khớp biểu cảm với nội dung câu kể (giận/sốc/cười khẩy/buồn).
  - Kiểm tra rõ ràng hành động minh họa (kiếm đâm đúng mục tiêu, mũi tên chú thích không đè mặt, nút gạch nét đứt rõ số).
  - Kiểm tra độ tách nền (DOF blur + rim light) và chuyển cảnh mờ đen mượt mà.
- Sửa các shot chưa đạt trước khi render full.

### Bước 6: Render 1080p@30fps (`16:9` mặc định hoặc `9:16` TikTok khi yêu cầu), Trộn 3 Stem Audio (-14 LUFS) & XÓA SẠCH TÀI NGUYÊN TẠM
1. Chụp chuỗi frame 30fps (hoặc encode trực tiếp GPU WebCodecs `1920×1080` cho YouTube `16:9`; khi người dùng yêu cầu bản dọc TikTok/Shorts thì dựng `1080×1920` tỷ lệ `9:16` canh chuẩn safe-zone TikTok, tránh vùng nút phải và 20% đáy).
2. Trộn video + `voice_only.wav` + `sfx_track.wav` + `bgm_track.wav` (chuẩn hóa `-14 LUFS`) và xuất **DUY NHẤT** 1 file thành phẩm:
   `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\<Ten-Phim>.mp4`
3. Kiểm duyệt QC nhanh (khớp thời lượng, đo `-14.0 ± 0.5 LUFS`, soi 6 frame đại diện).
4. **Xóa sạch 100% thư mục `_work_tmp/<Ten-Phim>/`** ngay sau khi QC đạt và xác minh `output\<Ten-Phim>\` chỉ chứa duy nhất file `.mp4`.
