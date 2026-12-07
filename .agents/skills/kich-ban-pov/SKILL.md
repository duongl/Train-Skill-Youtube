---
name: kich-ban-pov
description: >-
  Use this skill when the user wants to pitch, plan, or write Vietnamese 3D
  first-person POV interactive horror/thriller/survival short-film scripts
  (similar to Ban Chon Gi or Kiro Film), generate multi-voice TTS files,
  scene-by-scene 3D storyboards, thumbnail prompts, or continue the next episode
  based on audience voting results.
---

# Kịch Bản Phim Ngắn 3D POV Tương Tác (`kich-ban-pov`)

Skill này dẫn dắt quy trình lên ý tưởng, xây dựng hồ sơ series 6 phần, viết kịch bản từng tập, xuất đầy đủ bộ file lồng tiếng đa giọng (multi-voice), kế hoạch hình ảnh 3D và prompt thumbnail.

## Tài Liệu Tham Khảo (Đọc Khi Cần)

- Công thức ngách, mô-típ viral, cấu trúc 6 phần & quy tắc viết thoại: [niche-formula.md](./references/niche-formula.md)
- Khuôn mẫu chuẩn cho toàn bộ bộ file đầu ra (15 file): [file-templates.md](./references/file-templates.md)
- Script kiểm tra khớp dòng/khớp chữ tự động: [validate_script_pack.py](./scripts/validate_script_pack.py)

## Quy Trình Thực Hiện

### Bước 1: Xác định chế độ làm việc
Kiểm tra thư mục làm việc hiện tại xem đã có file `00-SERIES-*.md` chưa:
- **Chế độ A — Series mới**: Nếu chưa có series hoặc người dùng muốn đề tài mới → chuyển sang Bước 2.
- **Chế độ B — Viết phần tiếp theo (Phần 2..6)**: Nếu đã có `00-SERIES-<slug>.md` và tập trước → đọc hồ sơ series + kịch bản tập trước, rồi hỏi người dùng **kết quả bình chọn của khán giả** (nhánh thắng + tỉ lệ `%` nếu có, ví dụ: `KÉO EM LÊN GÁC 68%`) trước khi viết tập tiếp theo.

### Bước 2: Gợi ý 8 series & chốt lựa chọn (Chế độ A)
1. Đọc [niche-formula.md](./references/niche-formula.md).
2. Đề xuất **8 ý tưởng series** (tránh trùng series đã làm trong thư mục) theo định dạng:
   `STT. Tên Series — Logline ngắn (1–2 câu) • Vùng (Bắc/Trung/Nam) • Bối cảnh (từ 16 bối cảnh chuẩn) • Lựa chọn P1 (A / B) • Điểm (★★ hoặc ★★★)`
3. Dùng `ask_question` để người dùng chọn 1 trong 4 ý tưởng mạnh nhất (hoặc nhập ý tưởng/số khác), đồng thời nêu rõ cấu hình mặc định: **6 phần, khung 16:9, mỗi phần 50–80 giây, 13–18 khối thoại**.

### Bước 3: Viết Hồ Sơ Series (`00-SERIES-<slug>.md`) — Chỉ cho Phần 1
Thiết lập trước khi viết tập 1:
- **Luật của thực thể / kẻ giả mạo** (ví dụ: không thể tự vào nhà khi chưa được mời; không biết ký ức/thói quen đặc thù của người thật).
- **Manh mối gieo sớm & điểm lật kèo**: Chi tiết gieo ở Phần 1 → lật ở Phần 3 → giải nút ở Phần 5–6.
- **Bảng nhân vật & phân vai giọng** (nhân vật chính POV, người thân phụ, người thật, kẻ giả/thực thể).
- **Sơ đồ nhánh 6 phần** (mỗi phần 2 lựa chọn cuối tập, đều dẫn được về trục chính mà vẫn tạo hậu quả thực sự).

### Bước 4: Sinh trọn bộ file tập `tX` vào thư mục làm việc tạm `_work_tmp/<Ten-Phim>-tX/kich-ban/`
Đọc [file-templates.md](./references/file-templates.md) và tạo bộ file kịch bản/voice tạm (tuyệt đối KHÔNG tạo file kịch bản hay file phụ vào thư mục `output\<Ten-Phim>\`; toàn bộ tài nguyên tạm sẽ được `lam-video-pov` dọn sạch sau khi xuất xong `.mp4`):
1. `00-SERIES-<slug>.md` (ở thư mục series hoặc copy vào thư mục tập để tiện tra cứu)
2. `01-SCRIPT-<slug>-tX.txt` (kịch bản đầy đủ gồm bối cảnh, giờ, pin điện thoại, lời thoại, âm thanh)
3. `02-GIONG-<slug>.txt` (bảng phân giọng chi tiết: mã `#1..#6`, nhân vật, giới tính, tuổi, vùng miền, lưu ý sắc thái)
4. `02-VOICE-<slug>-tX.txt` (danh sách toàn bộ khối thoại chuẩn `V001..V###`)
5. `02-VOICE-DGT-<slug>-tX.txt` (bản đánh mã nhân vật `#1..#6` trên từng dòng cho tool TTS batch xuất `1.mp3..N.mp3`)
6. `02-VOICE-MAP-<slug>-tX.txt` (bảng ánh xạ `số dòng | V### | vai | mã giọng`)
7. `02-VOICE-TRON-<slug>-tX-<VAI>.txt` (mỗi nhân vật 1 file riêng + 1 file `KICHBAN` tổng hợp để người dùng tự đọc/tạo TTS thủ công xuất `V001.mp3..V###.mp3`)
8. `03-HINH-<slug>-tX.md` (storyboard 20–28 shot `s001..s028` gồm thời điểm, bối cảnh, vị trí camera POV, tay trái/tay phải, điện thoại/đèn pin, vị trí nhân vật, ánh sáng, chuyển động, SFX)
9. `04-THUMB-<slug>-tX.txt` (tiêu đề thumbnail 2–4 từ + chỉ định 1 từ màu vàng + bố cục 3D + prompt ảnh AI Google Flow/Imagen)
10. `05-TIEU-DE-<slug>-tX.txt` (tiêu đề YouTube/Shorts, mô tả, hashtag, bình luận ghim kêu gọi bình chọn)
11. `PAUSE-<slug>-tX.txt` (khoảng lặng kịch tính sau các khối thoại quan trọng, ví dụ: `V002:3.0,V003:2.0,V004:3.0`)

### Bước 5: Kiểm tra tự động (Bắt buộc)
Chạy script kiểm tra tính nhất quán giữa tất cả các file voice trước khi bàn giao:
```powershell
python ".agents/skills/kich-ban-pov/scripts/validate_script_pack.py" "_work_tmp/<Ten-Phim>-tX/kich-ban"
```
Đảm bảo báo `PASS`:
- Số dòng `02-VOICE`, `02-VOICE-DGT`, `02-VOICE-MAP` và tổng các file `02-VOICE-TRON-*` (trừ `KICHBAN`) khớp 100%.
- Nội dung từng câu thoại khớp từng chữ giữa tất cả các file.
- File `PAUSE` đúng cú pháp `V###:<seconds>` và không tham chiếu mã thoại không tồn tại.

### Bước 6: Báo cáo gọn cho người dùng
Trình bày ngắn gọn:
- Tóm tắt tập `X` (số khối thoại, số chữ, thời lượng ước tính, 2 lựa chọn cuối phần).
- Hướng dẫn nhanh 2 cách tạo voice (dùng file `02-VOICE-DGT` xuất `1.mp3..N.mp3`, hoặc dùng các file `02-VOICE-TRON-*` xuất `V001.mp3..V###.mp3`).
- Nhắc người dùng khi có file voice thì gọi skill `lam-video-pov`.
