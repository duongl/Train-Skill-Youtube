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
  host-laptop commentary cutaways (`*hây hô:` notes + thought bubbles + bold
  Vietnamese titles), REAL-WORLD PHOTOGRAPH & HISTORICAL ARTWORK integration
  (`photo_backdrop` monochrome-blurred real locations, pop-in framed `photo_card`
  evidence/relics/manuscripts with Ken Burns + red callouts, and `photo_cutaway`
  documentary inserts auto-fetched from Wikipedia/Wikimedia Commons or local files),
  DOM-measured zero-overflow text layout across all cards/captions/bubbles,
  strict speaker-locked lip-sync (ONLY cậu Hây Hô lip-syncs narrator voice-over),
  real multi-voice character dialogue (`vi-VN-HoaiMyNeural` female + pitch-distinct
  `vi-VN-NamMinhNeural` kings/heroes/rivals + auto-fitted comic speech bubbles),
  beat-by-beat 2D action choreography (`lunge_right`/`lunge_left`/`recoil`/`jump_cheer`/`cast_spell`/`eat_feast`/`impact_star`/`speed_lines`/`heart_pop`/`comic_banner`),
  full hand-inked 2D worlds, 31+ nature/foley SFX, 4-worker GPU ~60fps renderer
  (`16:9` & `9:16`), strictly MP4-only export into output/<Ten-Phim>/, and automatic
  temp cleanup.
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
   - **Dàn nhân vật sẵn dùng (100% An Toàn Bản Quyền — 18 mẫu nhân vật)**: `hayho` / `host_main` (**Cậu Hây Hô** — nhân vật đại diện chính thức lưu trong `charactor/`: **tóc xoăn bồng bềnh màu cam**, áo hoodie xanh dương + tai nghe đeo cổ ngồi bàn gỗ laptop bạc dán sticker sao cam + ly nước), **dàn Thần Thoại & Lịch Sử Việt Nam** (`than_tru_troi`, `lac_long_quan`, `au_co`, `vua_hung`, `son_tinh`, `thuy_tinh`, `my_nuong`, `thanh_giong`, `chu_dong_tu`, `mau_lieu_hanh`, `huyen_thien`, `tran_hung_dao`, `ong_tao`, `ba_chua_kho`, `thai_bach`, `villager`) và `jiangshi`. Mọi nhân vật có râu dài đều tách lớp ria mép trên miệng & râu cằm dưới miệng (nói không dính râu), vũ khí/đạo cụ cầm tay xoay nghiêng ra ngoài không che mặt. Hỗ trợ thêm thẻ cảnh báo miễn trừ (`disclaimer_card`) & thẻ hồ sơ di sản (`info_card`), cùng cờ `--out-mp4` cho quy trình ghép đại phim nhiều chương dài >1 tiếng.
2. **4 Kiểu Bối Cảnh & Hình Ảnh Thực Tế Kết Hợp Chuẩn `@VuiVe` ([vuive-worlds-2d.js](./resources/vuive-worlds-2d.js), [fetch_real_media.py](./scripts/fetch_real_media.py))**:
   - **Kiểu 1 — Nền Trắng Sạch Dẫn Chuyện + Thẻ Ảnh Tư Liệu Thật (`white_desk`, `white_stage` + `photo_card`)**: Cậu Hây Hô ngồi bàn gỗ với laptop bạc dán sao cam + ghi chú viết tay góc trái **`*hây hô: ...`** (font `Mali`, thay cho `*editor:`), kết hợp **bật thẻ ảnh thật ngoài đời** (`photo_card`: sách cổ, di tích, chân dung lịch sử, hiện vật, ảnh hiện trường) đóng khung viền mực / Polaroid / băng keo (`frame: "comic_border" | "polaroid" | "tape"`), nghiêng tự nhiên, zoom Ken Burns nhẹ, chú thích tiếng Việt và khoanh tròn đỏ chỉ điểm (`highlight_circle`).
   - **Kiểu 2 — Phông Nền Ảnh Thật Ngoài Đời Xóa Phông (`photo_backdrop` — chuẩn frame Cung điện Hofburg của `@VuiVe`!)**: Lấy **ảnh chụp thật địa danh/di tích** (tự động tải từ Wikipedia tiếng Việt/Anh, Wikimedia Commons hoặc dùng ảnh local) xử lý đen trắng xóa phông sáng (`bg_photo_mode: "mono_blur"`), màu xóa phông (`"color_blur"`), giúp dàn nhân vật 2D Chibi nét mực đậm đầy màu sắc nổi bật cực bắt mắt trên nền thật.
   - **Kiểu 3 — Cảnh Cắt Tư Liệu Toàn Màn Hình (`photo_cutaway`)**: Hiển thị ảnh thật sắc nét full khung kèm chuyển động Ken Burns chậm, tiêu đề đỏ viền đậm phía trên, nhãn chú thích nguồn góc dưới trái (`photo_caption`), khoanh đỏ điểm nhấn (`callout_circle`) và Host Mascot thò đầu góc màn hình bình luận.
   - **Kiểu 4 — Bối Cảnh 2D Vẽ Mực Đầy Đủ (`vn_palace_ink`, `forest_river_ink`, `mountain_peak_ink`, `storm_flood_ink`, `night_garden_ink`, `wood_interior_ink`, `mono_palace`)**: Nền vẽ nét mực đậm + chuyển sắc mềm, sao đêm, tường gạch, ván sàn phối cảnh, bụi hoa, thảm hoa văn cung đình, sông uốn lượn gợn sóng, lá rơi & sấm chớp vẽ tay.
   - **Nguồn ảnh thực tế tự động (`scripts/fetch_real_media.py`)**: Trong `storyboard.json`, chỉ cần khai báo `bg_photo: { "wiki_title": "Đền Hùng", "lang": "vi" }` (hoặc `query` Wikimedia Commons, hoặc `src` file ảnh local). `render_2d.py` tự động tải ảnh sạch độ phân giải cao về `_work_tmp/<Ten-Phim>/media/`, nạp sẵn vào bộ nhớ trình duyệt (`preload_images`) để 100% không nháy trắng frame đầu và tự xóa sạch sau khi xuất `.mp4`.
   - **Nguyên tắc phối trộn**: Mỗi video kể chuyện `@VuiVe` nên phối nhịp **30–40% ảnh thật / tư liệu lịch sử** (`photo_backdrop`, `photo_card`, `photo_cutaway`) xen kẽ **40% thế giới 2D vẽ mực** và **20–30% nền trắng Host bình luận** — vừa tăng độ tin cậy/tò mò kiến thức thật vừa giữ trọn sự duyên dáng hài hước của hoạt hình 2D.
3. **4 Nguyên Tắc Bắt Buộc Về Chữ, Khẩu Hình, Đối Thoại Đa Giọng & Hành Động Tức Thì**:
   - **KHÔNG BAO GIỜ tràn chữ khỏi khung (DOM Auto-Fit + HUD độc lập camera)**: Mọi `photo_caption`, `photo_card` (Polaroid/comic tự xuống 2 dòng & giãn viền đáy), `speech_bubble` (tự xuống 1–3 dòng & co giãn viền), `thought_bubble`, `disclaimer_card`, `info_card` và `comic_banner` đều đợi `document.fonts.ready` rồi đo trực tiếp chiều rộng glyph bằng `getComputedTextLength()` (`fitSingleLine` / `wrapCenteredSvgText`). Riêng `photo_caption` đặt trên tầng `#layer-hud` độc lập ngoài `#cam-root` và căn giữa khung hình để **không bị tràn viền hay cắt mép kể cả khi camera zoom**, còn `*hây hô:` tự đẩy xuống `top: 15.2%` nếu cùng shot có tiêu đề đỏ `#vv-title`.
   - **Khóa khẩu hình 100% theo đúng người nói (`Strict Speaker-Locked Lip-Sync`)**: Giọng người kể chuyện (`"speaker": "hayho"` hoặc không ghi `speaker`, đọc bằng `vui-ve`) **CHỈ CÓ CẬU HÂY HÔ (`hayho`/`host_main`) được mấp máy miệng**. Các nhân vật trong câu chuyện (Vua Hùng, Sơn Tinh, Thủy Tinh, Mỵ Nương...) **TUYỆT ĐỐI giữ miệng khép (diễn bằng mắt, lông mày, tư thế, tay & hành động)** trong lúc Hây Hô dẫn chuyện — không bao giờ mấp máy nhầm lời người kể!
   - **Đối thoại đa giọng thật giữa các nhân vật (`Multi-Voice Character Dialogue`)**: Khi câu chuyện có đoạn nhân vật đối thoại trực tiếp, gắn `"speaker": "<id_hoac_archetype>"` (ví dụ `"vua_hung"`, `"my_nuong"`, `"son_tinh"`, `"thuy_tinh"`) và `"bubble": "Lời thoại ngắn gọn"` trong `voice_lines`. `render_2d.py` tự động gộp toàn bộ câu dẫn của Hây Hô chạy 1 lần duy nhất qua `voice/speak.py` (load GPU OmniVoice 1 lần!), đồng thời lồng giọng riêng cho từng nhân vật truyện (`vi-VN-HoaiMyNeural` cho nhân vật nữ, `vi-VN-NamMinhNeural` chỉnh cao độ tự nhiên cho vua/trưởng lão `-1.8`, anh hùng `-0.4`, đối thủ `+1.6`, thiếu nhi `HoaiMy +1.5`, có thể tùy chỉnh bằng `"voice"` & `"pitch"`), cân mức `-16 LUFS` đồng đều, ghép nhịp đối đáp nhanh `0.16s` và tự động bật bong bóng thoại đúng trên đầu người đang nói!
   - **Minh họa tức thì từng hành động (`Beat-by-Beat Action Choreography` — CẤM đứng im 1 chỗ!)**: Mỗi shot chỉ chứa **1–2 câu thoại (`3–6 giây`)** gắn liền với đúng 1 biến cố/hành động cụ thể. Nói *"gặp nhau"* → nhân vật đi bộ bước vào (`move_to_x` + `walk: true`); nói *"tranh cãi"* → đối thoại đa giọng 2 phía + `shake_anger` + `point_up`; nói *"đánh nhau"* → `lunge_right` / `lunge_left` + `speed_lines` + sao va chạm `impact_star` (`"CHOANG!"`, `"BÙM!"`) + `recoil_right`/`recoil_left` + rung camera; nói *"đi ăn tiệc"* → chuyển sang `white_stage` (`banquet: true`) + `eat_feast` / `jump_cheer` + `heart_pop` + `comic_banner`! Xem thêm các hành động hỗ trợ trong [vuive-cast-2d.js](./resources/vuive-cast-2d.js) (`lunge_right`, `lunge_left`, `recoil_left`, `recoil_right`, `jump_cheer`, `shake_anger`, `cast_spell`, `bow`, `eat_feast`).
4. **Kho SFX 31+ Foley & Thiên Nhiên + Nhạc Nền Đa Chương ([build_sfx_track.py](./scripts/build_sfx_track.py))**:
   - Ưu tiên Foley thật `assets/sfx/` → API **`editornghiepdu-sfx`** → **31 hiệu ứng chống chói** (gồm đầy đủ `pop_soft`, `whoosh_soft`, `wolf_howl`, `owl_hoot`, `crow_caw`, `wind_whistle`, `forest_ambience`, `ocean_waves`, `river_flow`, `lightning_crack`, `sword_clash`, `magic_cast`...), mix sidechain dịu + master 2-pass **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`**.

---

## 2. Quy Trình Sản Xuất 1 Lệnh (`storyboard.json` → `.mp4`)

1. **Đọc Persona giọng nói** (`voice\vui-ve\persona.md` hoặc `voice\nam-minh-mac-dinh\persona.md`) và lập `_work_tmp\<Ten-Phim>\storyboard.json` (mặc định dùng engine `@VuiVe` 2D: `"engine": "vuive2d"`, xem mẫu chuẩn đầy đủ tại [sample_hayho_2d.json](./resources/sample_hayho_2d.json)).
2. **Xem trước QC Contact Sheet (~3 giây)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --preview-only --skip-voice
   ```
   Soi `_work_tmp/<Ten-Phim>/qc_sheet.jpg` bằng `read_file` để kiểm duyệt tạo hình Chibi, **0 lỗi tràn chữ**, **khóa khẩu hình đúng người nói**, tay diễn xuất, bong bóng thoại/suy nghĩ, tiêu đề & ghi chú `*hây hô:`.
3. **Render Thành Phẩm 4 Luồng GPU (~60 fps) + Voice + SFX + BGM (-14.0 LUFS)**:
   ```powershell
   python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard _work_tmp/<Ten-Phim>/storyboard.json --workers 4
   ```
   - Tự động xuất **DUY NHẤT** 1 file `.mp4` vào `output\<Ten-Phim>\<Ten-Phim>.mp4` (hoặc `output\<Ten-Phim>-9x16\<Ten-Phim>-9x16.mp4` khi `aspect: "9:16"`) và **xóa sạch 100% `_work_tmp\<Ten-Phim>\`** ngay sau khi ghép xong (tuân thủ nghiêm `AGENTS.md`).

## Kiểm tra MP4 sau mã hóa

Đặt mọi file làm việc trong một thư mục dự án riêng dưới _work_tmp/. Mỗi bản dọc thêm hậu tố -9x16 cho cả tên thư mục và tên MP4. Sau khi duyệt ảnh xem trước, dùng --keep-tmp khi cần nghe, xem và sửa tiếp. Chỉ dọn dữ liệu dự án sau khi đã duyệt đủ các bản xuất.

Bộ kiểm tra scripts/video_qc.py ở gốc kho đọc cả luồng hình và âm thanh, đối chiếu thời lượng với timeline, kiểm tra H.264, yuv420p, 30 fps, BT.709, −14,0 ± 0,4 LUFS và đỉnh thực ≤ −1,5 dBTP. Chạy lại bằng lệnh sau, thay đường dẫn và số giây theo timeline. Bổ sung --portrait cho bản dọc và --paper cho phim giấy.

    python scripts/video_qc.py <file.mp4> --duration <so-giay>

### Diễn xuất và dàn cảnh theo lời kể

- Mặc định dùng vui-ve. Khai báo tone trên mỗi dòng. Dùng --skip-voice chỉ để xem bố cục, sau đó xem lại với lời thật. Không tái sử dụng giọng cũ khi đổi tone, tốc độ hoặc giọng.
- cue_keyword và line_offset áp dụng cho nhân vật, keyframes, camera_cue, events, props và sfx. Từ khóa thiếu sẽ dừng dựng. Mốc trong câu được ước lượng theo vị trí chữ giữa start và end. Nghe lại để kiểm tra các câu có khoảng nghỉ dài.
- gaze từ −1 đến 1 hướng mắt sang trái hoặc phải màn hình. Các action nod, summon và flinch có nhịp lấy đà và hồi lại. Đặt enter thành false khi giữ nhân vật từ cảnh trước.
- Dùng river_hamlet_ink cho làng ven sông. Với storm_flood_ink, điều khiển rain, flood và lift bằng events. Đặt dur tính bằng giây và height theo tọa độ SVG. Ví dụ:

    {"events":[{"type":"lift","cue_keyword":"nâng","height":170,"dur":0.6}],"camera_cue":{"cue_keyword":"nâng"}}

- Một medallion cho từng lễ vật, gắn icon rice, cake, elephant_9, rooster_9 hoặc horse_9 và mốc riêng. Có thể đặt portrait trên shot, nhân vật, keyframe hoặc prop để tinh chỉnh riêng khung dọc. Thẻ dùng hud để độc lập với camera.
- Dùng playful_intro cho nhạc gảy mở bài. Nhạc tự sinh tự hạ xuống quanh câu punchline. Với nhạc ngoài, kiểm tra khoảng lặng bằng tai.
- Sau khi render có --keep-tmp, kiểm tra từng frame bằng lệnh dưới đây. Kiểm tra này bổ sung cho việc xem ảnh và nghe phim.

    python .agents/skills/phim-ke-chuyen-2d-vector/scripts/audit_2d.py _work_tmp/<Ten-Phim> _work_tmp/<Ten-Phim>-9x16
