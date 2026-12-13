---
name: lam-video-pov
description: >-
  Use this skill when the user wants to render and edit a Vietnamese 3D
  first-person POV interactive short film (from kich-ban-pov outputs and voice
  MP3 files) using 100% programmatic Three.js (toon shading, black outlines,
  fisheye POV camera, POV hands, 16 Vietnamese environments, subtitles, viewer
  comment/poll cards, interactive choice card), run the preview-and-fix QC loop,
  master audio to -14 LUFS, export strictly MP4-only into output/<Ten-Phim>/,
  automatically delete all temporary editing assets after export, or merge
  episodes into a full compilation MP4.
---

# Dựng Phim 3D POV Bằng Code Three.js (`lam-video-pov`)

Skill này dựng hoàn chỉnh video hoạt hình 3D POV tiếng Việt (`16:9` 1080p hoặc `9:16` Shorts 1080×1920), bao gồm: ghép voice đa giọng + SFX + chuẩn hóa `-14 LUFS`, dựng cảnh 3D bằng Three.js, vòng lặp **Xem Trước & Sửa Lỗi (Contact Sheet + Preview)**, xuất bản cuối **chỉ duy nhất file `.mp4`** và **tự động xóa sạch toàn bộ tài nguyên tạm** sau khi xong.

## Quy Tắc Xuất File & Dọn Bộ Nhớ (BẮT BUỘC TUYỆT ĐỐI)

- **Thư mục xuất cố định**: `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\` (mỗi phim nằm trong đúng 1 thư mục đặt theo tên phim đó).
- **CHỈ xuất đúng file `.mp4`**: Tuyệt đối không lưu thumbnail (`.jpg`/`.png`), file chữ (`.txt`/`.md`), file âm thanh (`.wav`/`.mp3`), file `.json`, `.html`, `.bat`, hay bản xem trước vào thư mục `output\<Ten-Phim>\`.
- **Dọn sạch tài nguyên tạm sau khi dựng xong**: Toàn bộ tài nguyên trung gian khi edit (chuỗi frame ảnh PNG, `preview-shots/`, `contact-sheet.jpg`, `xem-truoc.mp4`, `master-audio.wav`, `timeline.json`, `scene.html`, thư mục `_work_tmp/`) **BẮT BUỘC phải xóa sạch hoàn toàn** ngay sau khi file `.mp4` cuối cùng đạt QC để tránh đầy ổ cứng.

## Tài Liệu & Công Cụ Đi Kèm

- Đặc tả đồ họa Three.js (Toon viền đen, mắt cá, tay POV, 16 bối cảnh Việt, HUD, checklist lỗi 3D): [threejs-visual-spec.md](./references/threejs-visual-spec.md)
- Đặc tả âm thanh, SFX, chuẩn `-14 LUFS` & QC 6 khung hình: [audio-and-qc-spec.md](./references/audio-and-qc-spec.md)
- Template Three.js sẵn chạy: [pov-scene-template.html](./resources/pov-scene-template.html)
- Script ghép voice + `PAUSE` + xuất `timeline.json` & master `-14 LUFS`: [mix_audio_master.py](./scripts/mix_audio_master.py)
- Script tạo ảnh tổng hợp từng shot (Contact Sheet): [build_contact_sheet.py](./scripts/build_contact_sheet.py)
- Script ghép trọn bộ nhiều phần thành 1 file `.mp4`: [merge_series.py](./scripts/merge_series.py)

## Quy Trình Thực Hiện

### Bước 1: Kiểm tra tài nguyên & chốt cấu hình dựng
1. Tìm thư mục kịch bản tạm (`_work_tmp/<Ten-Phim>-tX/kich-ban/`) và thư mục file giọng đọc:
   - **Kiểu 1 (Batch DGT)**: `1.mp3..N.mp3` đi kèm `02-VOICE-MAP-<slug>-tX.txt`.
   - **Kiểu 2 (Thủ công)**: `V001.mp3..V###.mp3` (tự nhận theo tên `V###`, không cần MAP).
2. Xác định thư mục làm việc tạm `_work_tmp\<Ten-Phim>-tX\` (nơi chứa toàn bộ tài nguyên tạm để dễ xóa sạch ở Bước 6) và đường dẫn đích duy nhất:
   `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>-Phan-<X>\<Ten-Phim>-Phan-<X>.mp4`
3. Nếu người dùng muốn **Ghép Trọn Bộ** (`t1..tN` đã xuất xong) → chuyển thẳng sang **Bước 7**.
4. Dùng `ask_question` hỏi nhanh 3 cấu hình trước khi dựng:
   - **Chế độ render**: GPU máy cục bộ (nhanh) hay Headless Chromium/CPU.
   - **Khung hình & độ phân giải**: `16:9 • 1080p` (YouTube ngang) hoặc `9:16 • 1080×1920` (Shorts/TikTok/Reels).
   - **Nhận diện kênh**: Mặc định (**tay áo xanh navy cổ tay đỏ**, không hiện tên người nói) hoặc tùy chỉnh màu tay áo / tên kênh.

### Bước 2: Ghép trục thời gian âm thanh vào thư mục tạm (`_work_tmp`)
Chạy script ghép voice + khoảng lặng `PAUSE` + chuẩn hóa `-14 LUFS` (lưu toàn bộ vào `_work_tmp`, KHÔNG lưu vào `output`):
```powershell
python ".agents/skills/lam-video-pov/scripts/mix_audio_master.py" ^
  --script-dir "_work_tmp/<Ten-Phim>-tX/kich-ban" ^
  --voice-dir "<thu-muc-voice>" ^
  --out-dir "_work_tmp/<Ten-Phim>-tX" ^
  --intro-seconds 0
```
- **Lưu ý Tập `>= 2`**: Dùng `--intro-seconds 6` để dành đúng **6 giây đầu** cho đoạn `5 bình luận người xem` + `Thẻ kết quả bình chọn (%)` trước khi vào câu thoại đầu tiên.
- Kiểm tra `_work_tmp/<Ten-Phim>-tX/timeline.json`: tổng thời lượng khớp toàn bộ câu thoại + khoảng lặng + **4 giây cuối** cho Thẻ Lựa Chọn (`PHẦN X • BẠN CHỌN GÌ?`).

### Bước 3: Lập trình cảnh 3D Three.js trong `_work_tmp`
Đọc [threejs-visual-spec.md](./references/threejs-visual-spec.md) và tạo file dựng cảnh từ [pov-scene-template.html](./resources/pov-scene-template.html) vào `_work_tmp/<Ten-Phim>-tX/scene.html`:
- Dựng đúng các bối cảnh Việt trong `03-HINH` với `MeshToonMaterial` + viền đen (`createOutlinedMesh`), ống kính mắt cá `FOV 82°–90°`, tay POV (đèn pin + điện thoại cập nhật giờ/tin nhắn/cuộc gọi theo `timeline.json`).
- Cài đầy đủ HUD góc trên trái (giờ + pin giảm dần + viên thuốc vị trí), phụ đề trắng viền đen dưới giữa, mở đầu 6 giây bình luận & poll (nếu tập `>= 2`), và thẻ lựa chọn 2 nút Xanh/Đỏ + đếm ngược 3 giây ở cuối tập.
- Đảm bảo hàm `window.renderAt(timeSec)` hoạt động tất định (deterministic) để chụp từng khung hình chuẩn 30fps.

### Bước 4: Vòng lặp Xem Trước & Sửa Lỗi (BẮT BUỘC — Dùng file tạm trong `_work_tmp`)
Không bao giờ render thẳng bản 1080p khi chưa duyệt Contact Sheet:
1. Chụp khung hình đại diện từng shot vào `_work_tmp/<Ten-Phim>-tX/preview-shots/` và ghép Contact Sheet tạm:
   ```powershell
   python ".agents/skills/lam-video-pov/scripts/build_contact_sheet.py" ^
     --shots-dir "_work_tmp/<Ten-Phim>-tX/preview-shots" ^
     --out "_work_tmp/<Ten-Phim>-tX/contact-sheet.jpg"
   ```
2. Tự soi Contact Sheet bằng `read_file` theo **Checklist 5 lỗi 3D phổ biến** trong [threejs-visual-spec.md](./references/threejs-visual-spec.md) (vị trí nhân vật trên giường/gối, độ cao camera tầm mắt, lóa trắng mặt do đèn pin, đạo cụ khớp kiến trúc phòng, chữ phụ đề không bị cắt).
3. Nếu phát hiện lỗi → tự sửa code 3D ngay, chụp lại các shot vừa sửa.
4. Xuất video xem trước nhanh trong `_work_tmp/<Ten-Phim>-tX/xem-truoc.mp4` và hỏi người dùng: **Xuất bản cuối 1080p luôn** hay **Sửa thêm shot nào**.

### Bước 5: Xuất bản cuối DUY NHẤT file `.mp4` vào `output\<Ten-Phim>\`
Đọc [audio-and-qc-spec.md](./references/audio-and-qc-spec.md):
1. Render chuỗi khung hình 30fps (`1920x1080` hoặc `1080x1920`) vào `_work_tmp/<Ten-Phim>-tX/frames/` (hoặc pipe thẳng vào FFmpeg để tiết kiệm đĩa tối đa).
2. Ghép hình + `_work_tmp/<Ten-Phim>-tX/master-audio.wav` (`-14 LUFS`) xuất thẳng file cuối cùng:
   `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>-Phan-<X>\<Ten-Phim>-Phan-<X>.mp4`
   (`libx264`, `-crf 18`, `-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709`, `aac 192k`, `-movflags +faststart`).
3. **Không xuất thêm thumbnail hay bất kỳ file phụ nào khác** vào thư mục `output\<Ten-Phim>\`.

### Bước 6: Kiểm duyệt chất lượng (QC Gate) & XÓA SẠCH TÀI NGUYÊN TẠM
1. Kiểm tra file `.mp4` đích:
   - Thời lượng video khớp âm thanh (`ffprobe`).
   - Độ ồn đạt `-14.0 ± 0.4 LUFS, True Peak ≤ −1.5 dBTP` (`ffmpeg -af ebur128`).
   - Trích 6 khung hình kiểm tra tạm vào `_work_tmp/<Ten-Phim>-tX/qc/` và soi bằng `read_file` để chắc chắn không lỗi render.
2. **Dọn dẹp triệt để (BẮT BUỘC)**: Ngay khi QC đạt, xóa hoàn toàn toàn bộ tài nguyên edit tạm:
   ```powershell
   Remove-Item -Recurse -Force "_work_tmp\<Ten-Phim>-tX"
   if ((Test-Path "_work_tmp") -and ((Get-ChildItem "_work_tmp" | Measure-Object).Count -eq 0)) { Remove-Item -Force "_work_tmp" }
   ```
   - Xác minh thư mục `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\` **chỉ chứa đúng file `.mp4`** và không còn bất kỳ file trung gian nào.

### Bước 7: Ghép Trọn Bộ (`ghép trọn bộ`)
Khi mỗi tập đã nằm trong thư mục riêng, chạy script ghép trọn bộ (không tạo thêm file `.txt` thừa trong thư mục output):
```powershell
python ".agents/skills/lam-video-pov/scripts/merge_series.py" ^
  --inputs "output/<Ten-Phim>-Phan-1/<Ten-Phim>-Phan-1.mp4" "output/<Ten-Phim>-Phan-2/<Ten-Phim>-Phan-2.mp4" ... ^
  --trim-intro-after-first 6.0 ^
  --out "output/<Ten-Phim>-Tron-Bo/<Ten-Phim>-Tron-Bo.mp4"
```
- Script tự dùng thư mục tạm hệ thống (`tempfile.TemporaryDirectory`) và tự xóa sạch ngay khi ghép xong; mốc chương YouTube được in trực tiếp ra màn hình để bạn copy nếu cần, không sinh thêm file rác trong `output\<Ten-Phim>\`.

## Kiểm tra MP4 sau mã hóa

Đặt mọi file làm việc trong một thư mục dự án riêng dưới _work_tmp/. Mỗi bản dọc thêm hậu tố -9x16 cho cả tên thư mục và tên MP4. Sau khi duyệt ảnh xem trước, dùng --keep-tmp khi cần nghe, xem và sửa tiếp. Chỉ dọn dữ liệu dự án sau khi đã duyệt đủ các bản xuất.

Bộ kiểm tra scripts/video_qc.py ở gốc kho đọc cả luồng hình và âm thanh, đối chiếu thời lượng với timeline, kiểm tra H.264, yuv420p, 30 fps, BT.709, −14,0 ± 0,4 LUFS và đỉnh thực ≤ −1,5 dBTP. Chạy lại bằng lệnh sau, thay đường dẫn và số giây theo timeline. Bổ sung --portrait cho bản dọc và --paper cho phim giấy.

    python scripts/video_qc.py <file.mp4> --duration <so-giay>
