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
   - Điền đường dẫn ảnh/clip vào mảng `"media": [...]`.
4. **Chạy xem trước QC 9 nhịp (`--preview-only`)**:
   ```powershell
   python .agents/skills/edit-video-social/scripts/render_social.py --brief _work_tmp/<Ten-Video>/brief.json --preview-only --skip-voice
   ```
   Soi ảnh `_work_tmp/<Ten-Video>/qc_sheet.jpg` bằng `read_file` để chắc chắn không tràn chữ, không che vùng safe-zone TikTok/Reels, đúng giá & đúng ảnh khách.
5. **Render thành phẩm 1080×1920 + Giọng `social-tu-van` + Kho SFX thật `EDITORNGHIEPDU` + BGM (-14.0 LUFS)**:
   ```powershell
   python .agents/skills/edit-video-social/scripts/render_social.py --brief _work_tmp/<Ten-Video>/brief.json
   ```
   - Tự động gọi `voice\speak.py --voice social-tu-van` tạo `voice_only.wav` + `voice_timeline.json`.
   - Khóa khớp **100% từng beat & từng dòng báo giá** theo `voice_timeline.json` (tuyệt đối không lệch hình – tiếng!).
   - **Tích hợp kho SFX thật `editornghiepdu-sfx` (`scripts/editornghiepdu_sfx.py`)**: Tự động gọi API MCP chính thức của app `EDITORNGHIEPDU 2.0` (`sfx_status` → `sfx_search` → `sfx_resolve`) tải SFX thật đúng từng vai (`whoosh`, `pop`, `tick`, `slash`, `sub_drop`, `chime`, `coupon`, `cta`) — chỉ tự fallback sang SFX tổng hợp khi máy offline/chưa bật token.
   - Trộn giọng + SFX thật (đã lọc chống chói) + BGM chill-beat 112 BPM tự ducking, master 2-pass EBU R128 **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`** (sạch 100%, không vỡ tiếng!).
   - Xuất **DUY NHẤT** 1 file `.mp4` vào `output\<Ten-Video>\<Ten-Video>.mp4` và **tự động xóa sạch 100% thư mục `_work_tmp\<Ten-Video>\`** ngay sau khi ghép xong (tuân thủ nghiêm `AGENTS.md`).
