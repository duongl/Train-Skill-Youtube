---
name: phim-ke-chuyen-2d-vector
description: >-
  Use this skill when the user wants to plan, script, narrate via the unified
  workspace voice library (`voice/speak.py`: `vui-ve` OmniVoice clone or
  `nam-minh-mac-dinh`), and render a pure 2D Chibi-Comic Storytelling animation
  video 100% in the style of Vietnamese YouTube channel `@VuiVe` (Vui Vẻ /
  OverSimplified comic style) across ANY genre: Vietnamese & world folktales,
  mythology & game lore, funny history, urban legends, Asian ghost/jiangshi
  stories, or true-crime — complete with 1:1.15 chibi pawn-body characters (bold
  ink outlines, ZERO stick legs or floating necks), almond eyes with catchlights,
  deadpan/comic mouths, expressive 4-finger gesturing hands, alternating white
  host-laptop commentary cutaways (`*editor:` notes + thought bubbles + bold
  Vietnamese titles), blurred monochrome backdrops & full hand-inked 2D worlds,
  31+ nature/foley SFX, 4-worker GPU ~60fps renderer (`16:9` & `9:16`), strictly
  MP4-only export into output/<Ten-Phim>/, and automatic temp cleanup.
---

# Phim Kể Chuyện Hoạt Hình 2D Chuẩn 100% Style `@VuiVe` (`phim-ke-chuyen-2d-vector`)

Skill sản xuất trọn gói video kể chuyện **thuần hoạt hình 2D Chibi-Comic chuẩn 100% phong cách kênh YouTube `@VuiVe` (Vui Vẻ)** — tuyệt đối giữ trọn chất 2D vẽ tay mực đậm duyên dáng, hài hước và sắc nét (KHÔNG biến chất sang 3D, POV kinh dị hay giấy gấp Papercraft). Hỗ trợ đồng thời **`16:9` (YouTube `1920×1080`)** và **`9:16` (TikTok/Shorts `1080×1920`)**, render song song 4 luồng GPU (~60 fps) và xuất **CHỈ DUY NHẤT 1 file `.mp4`** vào `output\<Ten-Phim>\`.

---

## 1. DNA Mỹ Thuật 100% `@VuiVe` (Đóng Gói Trong Engine Mặc Định `vuive_2d_engine.html`)

1. **Tạo Hình Nhân Vật Chibi-Comic Chuẩn `@VuiVe` ([vuive-cast-2d.js](./resources/vuive-cast-2d.js))**:
   - **Tỉ lệ Chibi `1 : 1.15`**: Đầu lớn má bầu (hoặc đầu vuông bo góc cho Host Mascot) ngồi **trực tiếp lên cổ áo — KHÔNG vẽ cổ gầy rời, KHÔNG vẽ chân que/khớp robot**. Thân hình chuông/quân cờ gọn gàng bật nảy (*squash & stretch* + nhún nhảy nhịp nói).
   - **Nét mực kỹ thuật số đậm đồng đều (`#121114`, `5.5–6.5px` ở 1080p)** bao ngoài + nét mảnh hơn cho nếp áo/tóc bồng bềnh; tô màu phẳng rực rỡ phối tối đa 1 mảng bóng/highlight tối giản, da hồng nhạt `#ffe7db`, **bỏ mũi**.
   - **Mắt & Biểu cảm đặc trưng**: Nhân vật truyện dùng **mắt hạnh nhân có đốm sáng trắng** (thêm đuôi mi cong cho nhân vật nữ); Host Mascot dùng mắt vạch/chấm tối giản. **Miệng ẩn hoàn toàn ở dáng *deadpan*** và chỉ bật miệng chữ `"O"` / cười / nói khớp voice khi tương tác, kèm icon phản ứng (`!`, `?`, `💢`, `💧`, `✨`).
   - **Đôi tay truyện tranh diễn xuất thật**: 7 bộ bàn tay 4 ngón vẽ mực (`idle`, `think_chin` vuốt cằm, `point_up` giơ ngón trỏ, `explain_both` xòe 2 tay giải thích, `shock_both` ôm mặt sốc, `angry_fist` nắm đấm, `hold_prop` cầm bảo vật).
   - **Dàn nhân vật sẵn dùng**: `host_vuive` (Host áo vàng túi chéo tím ngồi laptop), `son_tinh`, `thuy_tinh`, `vua_hung`, `my_nuong`, `thai_bach`, `jiangshi` (cương thi chuẩn thumbnail `@VuiVe`), `villager`.
2. **3 Kiểu Bối Cảnh Chuyển Nhịp Linh Hoạt Của `@VuiVe` ([vuive-worlds-2d.js](./resources/vuive-worlds-2d.js))**:
   - **Kiểu 1 — Nền Trắng Sạch Dẫn Chuyện & Chọc Hài (`white_desk`, `white_stage`)**: Host ngồi bàn gỗ với laptop hồng + ghi chú viết tay góc trái **`*editor: ...`**, hoặc cảnh bàn tiệc + **bong bóng suy nghĩ có icon bên trong** + **tiêu đề tiếng Việt viền đậm nổi** (kiểu *"Hoàng đế Francis II"*).
   - **Kiểu 2 — Bối Cảnh 2D Vẽ Mực Đầy Đủ (`vn_palace_ink`, `forest_river_ink`, `mountain_peak_ink`, `storm_flood_ink`, `night_garden_ink`, `wood_interior_ink`)**: Nền vẽ nét mực đậm + chuyển sắc mềm airbrush, sao đêm, tường gạch, ván sàn phối cảnh, bụi hoa, thảm hoa văn cung đình, sông uốn lượn gợn sóng, lá rơi & sấm chớp vẽ tay.
   - **Kiểu 3 — Nền Mờ Đơn Sắc (`mono_palace`)**: Phông cảnh đen trắng làm mờ nhẹ giúp dàn nhân vật 2D đầy màu sắc bật hẳn lên khung hình.
3. **Nhịp Cắt Cảnh, Đồng Bộ Voice 1-1 & Giọng Kể (`voice/speak.py`)**:
   - **Giọng kể**: Dùng kho `voice/speak.py` — chọn **`--voice vui-ve`** (đã clone sẵn + đọc `voice/vui-ve/persona.md` trước khi viết thoại hài/tếu táo!) hoặc **`nam-minh-mac-dinh`** cho mạch kể nghiêm túc.
   - Khóa 100% từng shot, hành động tay (`keyframes[].cue_keyword`), bong bóng suy nghĩ, ghi chú `*editor:` và SFX theo `voice_timeline.json`. **Tuyệt đối cắt cảnh nhanh mỗi `3–6 giây`** xen kẽ cảnh truyện ↔ cảnh Host bình luận ↔ cận biểu cảm ↔ bong bóng icon (không đứng 1 chỗ nói dài!).
4. **Kho SFX 31+ Foley & Thiên Nhiên + Nhạc Nền Đa Chương ([build_sfx_track.py](./scripts/build_sfx_track.py))**:
   - Ưu tiên Foley thật `assets/sfx/` → API **`editornghiepdu-sfx`** → **31 hiệu ứng chống chói** (gồm đầy đủ `pop_soft`, `whoosh_soft`, `wolf_howl`, `owl_hoot`, `crow_caw`, `wind_whistle`, `forest_ambience`, `ocean_waves`, `river_flow`, `lightning_crack`, `sword_clash`, `magic_cast`...), mix sidechain dịu + master 2-pass **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`**.

---

## 2. Quy Trình Sản Xuất 1 Lệnh (`storyboard.json` → `.mp4`)

1. **Đọc Persona giọng nói** (`voice\vui-ve\persona.md` hoặc `voice\nam-minh-mac-dinh\persona.md`) và lập `_work_tmp\<Ten-Phim>\storyboard.json` (mặc định dùng engine `@VuiVe` 2D: `"engine": "vuive2d"`).
2. **Xem trước QC Contact Sheet (~3 giây)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --preview-only --skip-voice
   ```
   Soi `_work_tmp/<Ten-Phim>/qc_sheet.jpg` bằng `read_file` để kiểm duyệt tạo hình Chibi, tay diễn xuất, bong bóng suy nghĩ, tiêu đề & ghi chú `*editor:`.
3. **Render Thành Phẩm 4 Luồng GPU (~60 fps) + Voice + SFX + BGM (-14.0 LUFS)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --workers 4
   ```
   - Tự động xuất **DUY NHẤT** 1 file `.mp4` vào `output\<Ten-Phim>\<Ten-Phim>.mp4` (hoặc `output\<Ten-Phim>-9x16\<Ten-Phim>-9x16.mp4` khi `aspect: "9:16"`) và **xóa sạch 100% `_work_tmp\<Ten-Phim>\`** ngay sau khi ghép xong (tuân thủ nghiêm `AGENTS.md`).
