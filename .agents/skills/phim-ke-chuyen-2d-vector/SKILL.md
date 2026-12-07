---
name: phim-ke-chuyen-2d-vector
description: >-
  Use this skill when the user wants to plan, script, narrate via the unified
  workspace voice library (`voice/speak.py`: OmniVoice GPU clones or Edge-TTS),
  and render a 2D Textured-Vector 2.5D Parallax cinematic storytelling animation
  video (upgraded Kurzgesagt / HCN Studio / OverSimplified style) across ANY genre:
  mythology & game lore, Vietnamese & world folktales, urban legends, Chinese
  jiangshi & Taiwanese/Asian ghost stories, real-life true-crime investigations,
  or history/biography — complete with cel-shaded 2-bone IK rigged characters,
  secondary motion, smoothed viseme lip-sync, 4-layer parallax environments,
  keyword-locked props, 23+ anti-harshness SFX (+ EDITORNGHIEPDU API hook),
  multi-chapter adaptive BGM, 4-worker GPU ~60fps renderer (`16:9` & `9:16`),
  strictly MP4-only export into output/<Ten-Phim>/, and automatic temp cleanup.
---

# Phim Kể Chuyện Hoạt Hình 2D Vector v3.0 (`phim-ke-chuyen-2d-vector`)

Skill sản xuất trọn gói video kể chuyện hoạt hình **2D Textured-Vector + 2.5D Parallax điện ảnh** cho mọi thể loại (Sử Việt & Cổ tích, Thần thoại/Game Lore, Truyền thuyết đô thị, Ma cương thi/Ma Á Đông, Vụ án True Crime, Lịch sử/Tiểu sử) — hỗ trợ đồng thời **`16:9` (YouTube `1920×1080`)** và **`9:16` (TikTok/Shorts `1080×1920`)**, chạy **4 luồng Edge GPU (~60 fps)** và xuất **CHỈ DUY NHẤT 1 file `.mp4`** vào `output\<Ten-Phim>\`.

---

## 1. Kiến Trúc Nâng Cấp v3.0 (Vượt Trội So Với 2D Phẳng Thông Thường)

1. **Nhân vật 2D Cel-Shading + Khớp IK 2 Đoạn ([char-rig-2d.js](./resources/char-rig-2d.js))**:
   - Thân hình giải phẫu nét cong Bezier + đổ bóng 2 sắc độ (*cel-shading*) & viền Rim Light ấm/lạnh (xóa bỏ hoàn toàn kiểu ghép `<rect>` cứng đơ).
   - **2-Bone Soft IK** cho cả tay (`vai → khuỷu → bàn tay cầm đạo cụ`) và chân (`hông → gối → bàn chân`), hỗ trợ 9 dáng động (`idle`, `talk`, `point`, `attack` đủ 3 pha tụ lực–chém–dư lực, `defend`, `walk`, `shock_recoil`, `kneel`, `jiangshi_hop`).
   - **Secondary Motion sống động**: áo choàng, chỏm tóc, tua đỏ cây giáo, lá bùa trán tự bay theo gió; nhịp thở phập phồng; chớp mắt tự nhiên; 7 biểu cảm khuôn mặt (`calm`, `anger`, `shock`, `smirk`, `sad`, `fear`, `determined`) + **khẩu hình 6 dáng mượt đã lọc ngưỡng chống rung miệng**.
   - **9 tạo hình chuẩn thể loại** (`vn_peasant`, `vn_woman`, `vn_warrior`, `vn_child`, `myth_hero`, `taoist_priest`, `jiangshi`, `detective`, `civilian`) + **8 đạo cụ cầm tay** (`sword`, `peach_sword`, `spear_vn`, `torch`, `talisman`, `flashlight`, `folder`, `taoist_bell`).
2. **Bối Cảnh 4 Tầng Parallax Thật & Hạt Phim Điện Ảnh ([art-packs-2d.js](./resources/art-packs-2d.js) + [story2d_v3.html](./resources/story2d_v3.html))**:
   - Tách độc lập **5 lớp chiều sâu** (`sky 0.22x` → `far 0.50x` → `mid 0.82x` → `world 1.0x` → `fg 1.36x`) để mọi cú pan/zoom/ngước/cúi đều tạo chiều sâu 2.5D nổi khối thật sự.
   - **7 bối cảnh có sẵn giàu chi tiết & đám đông sống động**: `vn_village` (7 nhà tranh khói bếp + đình làng + sông lấp lánh + lũy tre + 8 nông dân hoạt động), `vn_battlefield` (cờ xí bay + lửa lò rèn), `asian_horror` (trăng tròn + miếu cổ + đèn lồng đỏ đung đưa), `true_crime_board` (bảng ghim ảnh chỉ đỏ + đèn điều tra), `myth_temple`, **`well_lookup`** (nhìn từ đáy giếng lên bầu trời), **`cliff_lookdown`** (cúi nhìn xuống vực sâu).
   - **Chất liệu Textured-Vector (Organic Film Grain `4.8%`)** + Rack Focus DOF + tiết chế ánh sáng (**KHÔNG spam flash/shimmer**).
   - **Hỗ trợ Native `16:9` & `9:16`** tự co khung hình chuẩn safe-zone TikTok/Shorts.
3. **Đồng Bộ Voice 1-1 & Luật Chống Đứng Hình > 4.5s ([render_2d.py](./scripts/render_2d.py))**:
   - Mọi shot, hành động (`keyframes[].cue_keyword`), đạo cụ (`props[].cue_keyword`) và SFX đều khóa trực tiếp theo `voice_timeline.json` (`phrase_time`).
   - **Director Anti-Static Validator**: Nếu bất kỳ cảnh nào kéo dài `> 4.5 giây` mà giữ nguyên góc máy, engine tự động nâng cấp thành cú đẩy/chuyển góc mượt (`wide → medium → closeup`) — tuyệt đối không để cảnh chết đứng im.
4. **Kho SFX 23+ Foley Chống Chói + Nhạc Nền Đa Chương ([build_sfx_track.py](./scripts/build_sfx_track.py))**:
   - Thứ tự ưu tiên: Foley thật trong `assets/sfx/` → API **`editornghiepdu-sfx`** (khi đã bật token) → 23 âm tổng hợp ấm mượt qua bộ lọc **Anti-Harshness** (`lowpass 4.8kHz`, cắt dải chói `1.3–2.5kHz`).
   - **Nhạc nền tự chuyển tâm trạng theo chương** (`folktale_warm`, `mystery`, `epic_battle`, `horror_drone`, `true_crime_pulse`, `emotional_outro`) hoặc dùng file `bgm_file` riêng, trộn sidechain ducking dịu (`ratio 1.8`) và master 2-pass chuẩn **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`**.

---

## 2. Quy Tắc Bắt Buộc (Visual-First, Di Sản Sử Việt & Clean Output)

- **Visual-First (KHÔNG chữ thừa / KHÔNG subtitle)**: Tuyệt đối không gắn phụ đề cứng, không mũi tên ghi tên nhân vật, không vẽ hộp chữ thay minh họa (chỉ dùng chữ *diegetic* thuộc vật thể như số `1, 2, 3`, đồng hồ, tờ hồ sơ).
- **Di sản Sử Việt & Đạo diễn Điện ảnh**: Luôn đối chiếu [vietnamese-heritage-bible.md](../papercraft/references/vietnamese-heritage-bible.md) và [cinematic-directing-mastery.md](../papercraft/references/cinematic-directing-mastery.md) (đúng trang phục, giáp vảy cá, thương tua đỏ, kiến trúc mái cong theo triều đại; chủ động góc ngước trời / cúi vực sâu / Dutch tilt).
- **Kho Giọng Nói Thống Nhất (`voice/speak.py`)**:
  - Đọc `voice\<ten-nhan-vat>\persona.md` trước khi viết thoại; mặc định `nam-minh-mac-dinh` (hoặc giọng clone OmniVoice GPU như `vui-ve` khi yêu cầu).
  - Tách riêng 100% `voice_only.wav` khỏi SFX; số tiền/tên riêng/từ tiếng Anh viết phiên âm chuẩn theo `persona.md`.
- **Xuất File & Dọn Rác (`AGENTS.md`)**:
  - CHỈ xuất đúng **1 file `.mp4`** duy nhất vào `output\<Ten-Phim>\<Ten-Phim>.mp4` (hoặc `output\<Ten-Phim>-9x16\<Ten-Phim>-9x16.mp4` với bản dọc).
  - Tự động xóa sạch **100% `_work_tmp\`** ngay sau khi QC đạt.

---

## 3. Quy Trình Sản Xuất 1 Lệnh (`storyboard.json` → `.mp4`)

1. **Lập `storyboard.json`** (dựa theo mẫu [sample_storyboard_v3.json](./resources/sample_storyboard_v3.json) và 6 preset thể loại tại [genre-presets.md](./references/genre-presets.md)), lưu vào `_work_tmp\<Ten-Phim>\storyboard.json`.
2. **Xem trước QC Contact Sheet (chỉ mất ~3 giây)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --preview-only --skip-voice
   ```
   Soi `_work_tmp/<Ten-Phim>/qc_sheet.jpg` bằng `read_file` để duyệt bố cục, góc máy, nhân vật, đạo cụ & vùng an toàn trước khi render full.
3. **Render Thành Phẩm 4 Luồng GPU (~60 fps) + Voice + SFX + Multi-Chapter BGM (-14.0 LUFS)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --workers 4
   ```
   - Tự gọi `voice\speak.py`, trích xuất RMS 30fps lái khẩu hình mượt, khóa 1-1 theo từng từ khóa, render song song 4 luồng GPU, trộn SFX + BGM đa chương chuẩn `-14.0 LUFS`, xuất duy nhất `.mp4` vào `output\<Ten-Phim>\` và xóa sạch 100% `_work_tmp\<Ten-Phim>\`.

---

## 4. Tài Liệu Tham Chiếu Chuyên Sâu Đi Kèm

- Bộ 6 Preset Thể Loại: [genre-presets.md](./references/genre-presets.md)
- Đặc tả Rig & Biểu cảm: [visual-rig-and-vfx-spec.md](./references/visual-rig-and-vfx-spec.md)
- Đặc tả VFX Tan biến, Sương mù & Chiến đấu: [vfx-dissolve-fog-combat-spec.md](./references/vfx-dissolve-fog-combat-spec.md)
- Thư viện VFX tất định 30fps: [vfx-library.js](./resources/vfx-library.js)
- Đặc tả Kịch bản & Âm thanh: [storytelling-and-audio-spec.md](./references/storytelling-and-audio-spec.md)
