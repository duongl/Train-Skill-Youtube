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

# Phim Kể Chuyện Hoạt Hình Stylized 3D / 2.5D PBR (`phim-ke-chuyen-2d-vector` v4.0 — Three.js Engine)

Skill sản xuất trọn gói video kể chuyện hoạt hình **Three.js WebGL PBR điện ảnh (v4.0)** (và vẫn giữ tương thích ngược 2D SVG khi cần `"engine": "svg"`) cho mọi thể loại (Sử Việt & Cổ tích, Thần thoại/Game Lore, Truyền thuyết đô thị, Ma cương thi/Ma Á Đông, Vụ án True Crime, Lịch sử/Tiểu sử) — hỗ trợ đồng thời **`16:9` (`1920×1080`)** và **`9:16` (`1080×1920`)**, chạy **4 luồng Edge GPU** và xuất **CHỈ DUY NHẤT 1 file `.mp4`** vào `output\<Ten-Phim>\`.

---

## 1. Kiến Trúc Nâng Cấp v4.0 (Three.js PBR Thật — Xóa Bỏ Hình Khối Vector Sơ Khai)

1. **Vật Liệu PBR Thật & Ánh Sáng Gaussian Lan Mịn ([pbr-materials-3d.js](./resources/pbr-materials-3d.js))**:
   - Phản chiếu kim loại thực qua **PMREM Environment Map** + Bump/Roughness Map thủ tục cho mọi vật liệu: **Đồng Đông Sơn (`bronze`, `bronzeStatue`, `dongSonDrum` chạm nổi 14 tia & chim Lạc), Vàng cổ (`gold`), Sắt rèn (`iron`), Bạch kim/Nhôm (`platinum`), Ngọc lục bảo/Pha lê/Kim cương (`jade`, `aquaCrystal`, `diamond`), Đá núi địa tầng (`stone`), Gỗ sơn son (`lacquerWood`) và Thảm cung đình nhung đỏ dệt hoa văn Đông Sơn (`royalCarpet`)**.
   - **Ánh sáng Glow Gaussian (`exp(-r²·4.8)`)** lan mềm tự nhiên không viền tròn cứng; **Mây & sương mù thể tích đa tần fBM** không hình tròn; **Mặt nước & Sông uốn lượn GLSL** có sóng chảy ngẫu nhiên, bọt sóng và phản quang!
2. **Nhân Vật Điêu Khắc 3D Liền Khối — Gương Mặt, Tóc Đa Lọn, Tai Giải Phẫu & Râu Nhiều Lớp ([sculpted-cast-3d.js](./resources/sculpted-cast-3d.js))**:
   - Thân hình `LatheGeometry` liền khối cổ–vai–lưng, khớp vai/khuỷu tay/đầu gối liên kết mượt; **đầu điêu khắc 1 khối liền mạch biến dạng theo từng nhân vật** (quai hàm vuông nam tính, gò má V-line sắc lạnh, mặt trái xoan thanh tú...).
   - **Tóc đa lọn cong 3D (`CatmullRomCurve3` tapered strands)** có mái rẽ & đuôi chảy lớp, **tai giải phẫu** có vành `helix` + hốc `concha` + dái tai (hoặc vây rồng có xương vàng kim), **râu bạc 7 lớp + ria mép cong vuốt nhọn**, kết hợp **viền mực mảnh 2D (`2.4%` warm ink silhouette)** kế thừa tinh tế từ `lam-video-pov` (giữ trọn chất 2D/2.5D Donghua, không biến chất thành POV kinh dị).
   - Hỗ trợ điêu khắc sinh vật & bảo vật 3D trực tiếp trong cảnh (`white_serpent`, `sacred_gifts`, `iron_net`, `bronze_statue`).
3. **Thế Giới 3D, Ánh Sáng 4 Màu, Vòm Trời 360° & Hệ Sinh Thái Động ([worlds-3d.js](./resources/worlds-3d.js) + [story-atmosphere-3d.js](./resources/story-atmosphere-3d.js) + [story3d_v4.html](./resources/story3d_v4.html))**:
   - Kế thừa chọn lọc từ repo đã train (`lights.json`, `paper-sky-dome.js`, `paper-life.js` — bỏ hoàn toàn vân giấy/giấy gấp để giữ bản sắc 2D/2.5D điện ảnh): **bộ ánh sáng 4 màu đo chuẩn** (`day`, `golden-hour`, `palace`, `mist`, `storm`, `night`), **vòm trời sơn họa 360° + tia nắng xuyên mây**, **đàn chim bay lượn quanh núi, đom đóm rừng, tàn lửa cung điện**.
   - Núi địa hình đa tầng fBM phủ cây rừng & tượng đồng cổ, sông chảy uốn lượn ngẫu nhiên, lá rừng rơi bay trong gió, đá rêu & lư hương tiền cảnh, **tia sét 3D phân nhánh fractal** chiếu sáng mặt sóng, hỗ trợ góc máy ngước trời (`lookup`), cúi vực (`lookdown`), Dutch tilt và cắt cảnh liên tục theo đúng từng ý lời kể.
4. **Kho SFX 31+ Foley & Âm Thanh Thiên Nhiên + Nhạc Nền Đa Chương ([build_sfx_track.py](./scripts/build_sfx_track.py))**:
   - Thứ tự ưu tiên: Foley thật trong `assets/sfx/` → API **`editornghiepdu-sfx`** (khi đã bật token) → **31 hiệu ứng tổng hợp chống chói** bao gồm đầy đủ âm thanh rừng & biển: **`wolf_howl` (sói hú), `owl_hoot` (chim cú), `crow_caw` (quạ kêu), `wind_whistle` (gió rít), `forest_ambience` (gió rừng lá rơi), `ocean_waves` (sóng biển rì rào & đập bờ đá), `river_flow` (sông suối chảy), `lightning_crack` (sét nổ rền vang)** cùng toàn bộ SFX chiến đấu & cung đình.
   - **Nhạc nền tự chuyển 6 tâm trạng theo chương** (`folktale_warm`, `mystery`, `epic_battle`, `horror_drone`, `true_crime_pulse`, `emotional_outro`), trộn sidechain ducking dịu (`ratio 1.8`) và master 2-pass chuẩn **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`**.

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
