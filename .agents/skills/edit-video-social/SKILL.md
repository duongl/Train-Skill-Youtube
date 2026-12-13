---
name: edit-video-social
description: >-
  Edit video social (Facebook Reels, TikTok, YouTube Shorts 9:16 & 16:9) cho doanh nghiệp, cửa hàng, spa, chăm sóc xe,
  nha khoa, nội thất, F&B: biến ảnh tĩnh hoặc clip ngắn của khách thành video quảng cáo bán hàng/ưu đãi combo cực sắc nét
  với chuyển cảnh Ken Burns + whip-zoom, thẻ báo giá kính mờ Glassmorphic có ánh sáng lướt (shimmer), bộ đếm số tiền chạy động,
  cú gạch chéo giá cũ tính tiết kiệm, checklist dấu tích & badge TẶNG, thẻ Coupon xé rãnh, hộp thoại lưu ý/giới hạn suất,
  nút CTA từ khóa phát sáng chuẩn safe-zone, giọng đọc clone `social-tu-van` (OmniVoice GPU) và bộ SFX chống chói tai chuẩn -14.0 LUFS.
---

# Edit Video Social (Commercial Reels / TikTok / Shorts Engine)

Skill chuyên dụng để dựng **video quảng cáo ưu đãi dịch vụ / báo giá combo / chốt đơn social** (`45–120 giây`, mặc định **`9:16` — `1080×1920 @ 30fps`** hoặc **`16:9` — `1920×1080`**), được thiết kế nâng cấp vượt trội so với mẫu tham chiếu AP Car Care (`720×1280`, peak bị vỡ `+1.2 dBFS`, thẻ tĩnh).

---

## 1. Cấu Trúc 9 Nhịp Chốt Đơn Chuyển Đổi Cao (High-Converting 9-Beat Formula)

| Nhịp | Loại (`type`) | Mục tiêu tâm lý | Hình ảnh & Chuyển động nâng cấp | SFX đi kèm |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `hook` | Đánh trúng nỗi đau chi phí | Chữ kinetic trên/dưới nổi bật + gradient xanh/vàng phát sáng trên nền ảnh Ken Burns sắc nét | `sub_drop` + `pop` |
| **2** | `bridge` | Kéo người xem vào cuộc trò chuyện | Hộp typo giữa màn hình bật nảy (`ANH CHỊ THỬ TÍNH NHÉ!`) + flash chuyển cảnh | `whoosh` + `pop` |
| **3** | `retail_anchor` | Neo giá lẻ từng dịch vụ | Thẻ kính mờ Glassmorphic có vệt sáng shimmer, từng dòng dịch vụ + icon SVG trượt vào khớp 1-1 giọng đọc, bộ đếm `TỔNG` chạy số + dòng kicker (`...CHƯA TÍNH KHỬ MÙI`) | `pop` từng dòng + `sub_drop` + `chime` |
| **4** | `combo_hero` | Đập giá Combo ưu đãi | Tiêu đề thương hiệu + tên Combo + **giá ưu đãi chạy số siêu to** + checklist dấu tích xanh & huy hiệu **`TẶNG`** phát sáng | `sub_drop` + `chime` + `tick` |
| **5** | `price_slash` | Cú gạch giá & Tiết kiệm | **Vạch gạch chéo màu đỏ-cam phát sáng chém ngang giá lẻ cũ**, hiện giá combo mới + số tiền **`TIẾT KIỆM`** màu vàng kim bùng nổ | `slash` + `sub_drop` + `chime` |
| **6** | `bonus_coupons` | Xếp chồng quà tặng (Value Stack) | **3 thẻ Coupon có rãnh khuyết hai bên** bật lên lần lượt 1-2-3 + tổng giá trị quà tặng chạy số | `pop` 1-2-3 + `chime` |
| **7** | `disclaimer` | Tạo uy tín & để ảnh sản phẩm thở | Hộp `LƯU Ý` gọn gàng đặt ở 1/3 dưới (vẫn trên vùng caption 20%), để lộ 70% khung hình khoe ảnh xe/sản phẩm thật của khách! | `whoosh` |
| **8** | `scarcity` | Tạo độ khan hiếm & thúc đẩy hành động | Số suất vàng kim khổng lồ (`CHỈ 10 SUẤT`) + nút pill thời hạn phát sáng | `sub_drop` + `tick` |
| **9** | `cta_geo` | Chốt đơn theo địa phương | Gọi thẳng khu vực/địa chỉ của khách + **Nút từ khóa trắng phát sáng có vệt shimmer & nhịp đập** (`INBOX NGAY TỪ KHÓA ...`) + Tên thương hiệu & Hotline | `whoosh` + `chime` |

---

## 2. Quy Trình Sản Xuất Từ Tin Nhắn & Ảnh Khách Hàng → Thành Phẩm `.mp4`

1. **Thu thập Brief của khách**: Ảnh chụp dịch vụ/xe/cửa hàng (hoặc clip ngắn), tên thương hiệu, danh sách dịch vụ lẻ & giá tham khảo, tên Combo & giá ưu đãi, quà tặng/coupon, hạn ưu đãi, số suất, địa chỉ/khu vực & từ khóa CTA.
2. **Đọc Persona giọng nói** tại [voice/social-tu-van/persona.md](../../../voice/social-tu-van/persona.md) trước khi viết lời thoại trong `brief.json` (nhớ viết số tiền & ngày tháng bằng chữ tiếng Việt trong `voice_lines` để OmniVoice đọc cực mượt!).
3. **Tạo file `brief.json`** dựa trên mẫu [resources/sample_manh_cuong_brief.json](./resources/sample_manh_cuong_brief.json):
   - Chọn bảng màu thương hiệu (`theme`: `cyan-pro`, `gold-luxury`, `crimson-sport`, `emerald-fresh`, hoặc `accent_color` hex riêng).
   - Điền đường dẫn ảnh/clip vào mảng `"media": [...]`. **Mặc định tắt hạt bay (`particles: false`)** và **tiết chế ánh sáng** (shimmer chỉ lướt nhẹ **1 lần duy nhất** ở các thẻ điểm nhấn `combo_hero` / `price_slash` / `cta_geo` — không lặp vòng; splash-light chuyển cảnh chỉ điểm cực dịu `<= 14%` ở đúng 2 mốc đập giá cao trào, tuyệt đối không spam lóe sáng mỗi nhịp; có thể tắt hẳn bằng `"card_shimmer": false` hoặc `"cut_flash": false`).
   - Nếu khách cung cấp logo thương hiệu PNG nền trong suốt, truyền `"brand_logo": "<đường dẫn file .png>"` để tự động thay dòng chữ thương hiệu đầu màn hình bằng logo thật sắc nét có đổ bóng nổi.
   - Nếu khách gửi kèm file nhạc nền riêng (`.mp3`/`.wav`), truyền `"bgm_file": "<đường dẫn>"` và `"bgm_volume": 0.25` (**20%–30%**, tự động chuẩn hóa và ducking nhẹ dưới voice để không bao giờ át giọng & SFX!).
4. **Chạy xem trước QC 9 nhịp (`--preview-only`)**:
   ```powershell
   python .agents/skills/edit-video-social/scripts/render_social.py --brief _work_tmp/<Ten-Video>/brief.json --preview-only --skip-voice
   ```
   Soi ảnh `_work_tmp/<Ten-Video>/qc_sheet.jpg` bằng `read_file` để chắc chắn không tràn chữ, không che vùng safe-zone TikTok/Reels, đúng giá & đúng ảnh khách.
5. **Render thành phẩm 1080×1920 (4 luồng GPU ~50–70 fps) + Giọng `social-tu-van` + SFX mềm không spam + Nhạc nền 20–30% (-14.0 LUFS)**:
   ```powershell
   python .agents/skills/edit-video-social/scripts/render_social.py --brief _work_tmp/<Ten-Video>/brief.json --workers 4
   ```
   - Tự động gọi `voice\speak.py --voice social-tu-van` tạo `voice_only.wav` + `voice_timeline.json` (đã có bộ lọc triệt 100% tiếng bật nghẹn đầu/cuối câu).
   - Khóa khớp **100% từng beat & từng dòng báo giá** theo `voice_timeline.json` (tuyệt đối không lệch hình – tiếng!).
   - **Bộ SFX tinh tế, mềm mại, không cứng và không spam** (tự ưu tiên kéo file gốc từ API `editornghiepdu-sfx` khi đã bật token, fallback sang bộ tổng hợp mềm mượt trong `social_sfx.py`):
     - `swoosh` (mềm mượt chuyển cảnh/thẻ), `pop` (nẩy mềm cho từng dòng bullet & thẻ Coupon), `counter_rise` (âm tăng dần vút lên theo số tiền chạy động), `cash_coin` (vừa đủ tinh tế ở đúng 3 mốc Tổng/Combo/Tiết kiệm — không spam), `bling` (lấp lánh nhẹ ở badge `TẶNG`, `Coupon` và nút `CTA`), `slash` (gạch giá).
   - Trộn giọng + SFX + nhạc nền khách (`20–30%` có sidechain ducking), master 2-pass EBU R128 **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`** (sạch 100%, không vỡ tiếng!).
   - Xuất **DUY NHẤT** 1 file `.mp4` vào `output\<Ten-Video>\<Ten-Video>.mp4` và **tự động xóa sạch 100% thư mục `_work_tmp\<Ten-Video>\`** ngay sau khi ghép xong (tuân thủ nghiêm `AGENTS.md`).

## Kiểm tra MP4 sau mã hóa

Đặt mọi file làm việc trong một thư mục dự án riêng dưới _work_tmp/. Mỗi bản dọc thêm hậu tố -9x16 cho cả tên thư mục và tên MP4. Sau khi duyệt ảnh xem trước, dùng --keep-tmp khi cần nghe, xem và sửa tiếp. Chỉ dọn dữ liệu dự án sau khi đã duyệt đủ các bản xuất.

Bộ kiểm tra scripts/video_qc.py ở gốc kho đọc cả luồng hình và âm thanh, đối chiếu thời lượng với timeline, kiểm tra H.264, yuv420p, 30 fps, BT.709, −14,0 ± 0,4 LUFS và đỉnh thực ≤ −1,5 dBTP. Chạy lại bằng lệnh sau, thay đường dẫn và số giây theo timeline. Bổ sung --portrait cho bản dọc và --paper cho phim giấy.

    python scripts/video_qc.py <file.mp4> --duration <so-giay>
