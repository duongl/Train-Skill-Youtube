# Phân Tích & Nâng Cấp Skill: `Edit video social` (Quảng Cáo Dịch Vụ / Báo Giá Combo 9:16)

- **Video mẫu phân tích**: `C:\Users\ASUS\Downloads\FDown.vn_Tai_video_Facebook_720p (HD)_40e6.mp4` (*AP Car Care — Combo Reset Nội Thất*)
- **Thông số gốc đo được**: `720×1280` (`9:16`), `30 fps`, `50.3 giây`, bitrate `804 kbps`, âm lượng `-14.1 LUFS`, **True Peak bị quá ngưỡng `+1.2 dBFS`** (vỡ nhẹ ở đỉnh SFX).
- **Skill đóng gói**: `.agents/skills/edit-video-social/`
- **Giọng clone đã train**: `voice/social-tu-van/` (OmniVoice GPU `voice_prompt.pt` tách từ giọng tư vấn chuẩn sạch `15.55s – 24.40s` trong video mẫu + `persona.md` + `profile.json`).

---

## 1. Bóc Tách Chi Tiết Video Mẫu (33 Khung Hình + Lời Thoại Whisper)
1. **Nhịp dựng 9 hộp thoại chốt đơn (50.3s)**:
   - `00:00–00:04.2` **Hook nỗi đau**: Chữ trắng đậm trên (`LÀM LẺ TỪNG DỊCH VỤ?`), xanh dương dưới (`CỘNG LẠI CÓ KHI TỐN HƠN CẢ TRIỆU`).
   - `00:04.2–00:05.8` **Cầu nối**: `ANH CHỊ THỬ TÍNH NHÉ` bật giữa màn hình.
   - `00:05.8–00:15.0` **Hộp thoại Neo Giá Lẻ**: Thẻ đen trong suốt viền xanh dương, lần lượt hiện từng hạng mục + icon + giá tham khảo (`~2.000.000Đ`, `~1.000.000Đ`) → gạch ngang cộng **`TỔNG 3.000.000Đ`** + dòng kicker `...CHƯA TÍNH KHỬ MÙI`.
   - `00:15.2–00:24.2` **Hộp thoại Combo Ưu Đãi**: `TẠI AP CAR CARE` / `COMBO RESET NỘI THẤT` / `CHỈ TỪ 2.200.000Đ` → hiện từng dòng checklist dấu tích xanh + badge **`TẶNG`**.
   - `00:24.4–00:30.4` **Cú Gạch Giá & Tiết Kiệm**: Gạch ngang `3.000.000Đ` → hiện `2.200.000Đ` → nhấn lớn **`TIẾT KIỆM KHOẢNG 800.000Đ`**.
   - `00:30.6–00:35.0` **Hộp thoại Tặng Thêm Coupon**: 3 thẻ `COUPON` xếp hàng ngang → `3 COUPON • TỔNG TRỊ GIÁ 300.000Đ`.
   - `00:35.2–00:39.6` **Hộp Lưu Ý dưới đáy**: Thu gọn xuống dưới để lộ rõ cảnh kỹ thuật viên đang chăm sóc xe.
   - `00:39.8–00:44.2` **Hộp Giới Hạn Suất**: `CHỈ 10 SUẤT MỖI CHI NHÁNH` + pill `ÁP DỤNG ĐẾN HẾT 30/11`.
   - `00:44.4–00:50.3` **Hộp CTA Địa Phương**: `ANH CHỊ Ở TÂN PHÚ • QUẬN 7` + nút trắng phát sáng `INBOX NGAY TỪ KHÓA RESET` + tên thương hiệu.

---

## 2. Các Điểm Nâng Cấp Vượt Trội Hơn Bản Mẫu Trong Skill `Edit video social`
| Hạng mục | Video mẫu gốc | Skill `Edit video social` nâng cấp |
| :--- | :--- | :--- |
| **Độ phân giải & Độ nét** | `720×1280` (`804 kbps`, hơi bệt) | **`1080×1920` Full HD 9:16** (hoặc `1920×1080` 16:9), CRF 17 sắc nét tuyệt đối |
| **Ảnh nền từ khách hàng** | Cần quay sẵn clip dài | **Tự biến ảnh chụp tĩnh của khách** thành chuyển động Ken Burns mượt + whip-zoom + flash nhẹ + bokeh hạt sáng |
| **Thẻ báo giá & Hộp thoại** | Hộp tối phẳng, ít hiệu ứng chuyển động | **Glassmorphism cao cấp** có vệt sáng shimmer lướt chéo, spring-bounce pop-in, 4 bảng màu thương hiệu (`cyan-pro`, `gold-luxury`, `crimson-sport`, `emerald-fresh`) |
| **Con số báo giá & Gạch giá** | Hiện cứng trực tiếp | **Bộ đếm số tiền chạy động** (`0 → 2.200.000Đ`), **vạch laser đỏ-cam chém chéo gạch giá cũ**, thẻ Coupon có rãnh khuyết thật, nút CTA có vệt sáng quét & nhịp đập |
| **SFX & Master Âm thanh** | True Peak **`+1.2 dBFS` (vỡ đỉnh)** | Bộ SFX chống chói (`whoosh`, `pop`, `tick`, `slash`, `sub_drop`, `chime`) + beat BGM 112 BPM tự ducking dưới giọng, master 2-pass chuẩn **`-14.0 LUFS`**, **`Peak <= -1.5 dBFS`** |
| **Đồng bộ Voice – Hình** | Cắt tay thủ công | **Khóa 1-1 trực tiếp vào `voice_timeline.json`** (từng dòng báo giá & từng dấu tích khớp chính xác từng chữ giọng `social-tu-van`!) |

---

## 3. Tích Hợp Kho SFX Thật `EDITORNGHIEPDU 2.0` (`editornghiepdu-sfx` MCP)
- Đã cấu hình MCP server `editornghiepdu-sfx` trong `C:\Users\ASUS\.gemini\config\mcp_config.json` trỏ thẳng tới `C:\Users\ASUS\AppData\Local\Programs\dmt-editornghiepdu\resources\agent\sfx-mcp\bin\sfx-mcp.js`.
- Đã tích hợp cầu nối [editornghiepdu_sfx.py](.agents/skills/edit-video-social/scripts/editornghiepdu_sfx.py) trực tiếp vào `social_sfx.py` & `render_social.py` để tìm và lấy **file SFX gốc chất lượng phòng thu** cho 8 nhóm âm thanh quảng cáo (`whoosh`, `pop`, `tick`, `slash`, `sub_drop`, `chime`, `coupon`, `cta`), ghép xong ra đúng 1 file `.mp4` trong `output\<Ten-Video>\` rồi **tự động xóa sạch 100% tài nguyên tạm trong `_work_tmp\`**.
