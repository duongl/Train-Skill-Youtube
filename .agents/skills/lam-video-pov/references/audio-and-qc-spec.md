# Đặc Tả Âm Thanh, SFX, Chuẩn `-14 LUFS` & QC Gate

## 1. Quy Trình Trộn Âm Thanh Chuẩn `-14 LUFS`

### 1.1. Nguyên tắc đồng bộ Voice + `PAUSE`
- Mọi câu thoại đều xuất file MP3 riêng (`1.mp3..N.mp3` hoặc `V001.mp3..V###.mp3`).
- Khoảng nghỉ mặc định giữa 2 câu thoại thường: **`0.35s`** (để nhịp hội thoại tự nhiên, không chồng chữ).
- Nếu mã `V###` có trong file `PAUSE-<slug>-tX.txt` (ví dụ `V002:3.0`), dùng chính xác thời gian lặng đó thay cho khoảng nghỉ mặc định để chừa đất cho hành động 3D và tiếng động (SFX).
- Giọng nói qua điện thoại (như vai `#4 BO` gọi điện): áp dụng bộ lọc bandpass FFmpeg `highpass=f=350,lowpass=f=3200,acompressor=threshold=-18dB:ratio=3` để nghe đúng chất loa điện thoại.
- Giọng kẻ giả mạo đứng sau cửa (`#6 QUY`): có thể thêm lọc hơi đục/vang nhẹ `lowpass=f=2400,aecho=0.8:0.6:35:0.25`.

### 1.2. Lớp Âm Thanh Nền & SFX (Tự tạo bằng FFmpeg nếu chưa có kho SFX)
Khi chưa có sẵn file âm thanh ngoài, có thể tổng hợp nhanh âm nền & SFX cơ bản bằng `ffmpeg` (`anoisesrc`, `aevalsrc`, `sine`):
- **Mưa đêm nền (`-26 dB`)**: `anoisesrc=color=pink:duration=<D>,bandpass=f=1200:width_type=h:w=1800,volume=0.05`
- **Horror sub-drone (`-24 dB`)**: `sine=frequency=52:duration=<D>` trộn `sine=frequency=55:duration=<D>` (tạo nhịp phách 3Hz rợn người), `lowpass=f=120,volume=0.07`
- **Tiếng gõ cửa (3 tiếng)**: 3 xung noise ngắn `0.06s` lọc `lowpass=f=380` cách nhau `0.28s`
- **Stinger kinh dị (cao trào lộ mặt)**: kết hợp `sine` trượt tần số + noise burst `0.6s` + reverb dài
- **Tiếng đồng hồ đếm ngược 3–2–1**: 3 tiếng tick ngắn `sine=frequency=900:duration=0.04` mỗi `1.0s` ở 3 giây cuối thẻ lựa chọn.

### 1.3. Chuẩn hóa đầu ra (`-14 LUFS`)
Áp dụng cho bản mix cuối (Voice + Ambience + SFX):
```text
loudnorm=I=-14:TP=-1.5:LRA=11
```
Xác minh lại bằng lệnh đo:
```powershell
ffmpeg -i "final.mp4" -af "ebur128=framelog=quiet" -f null -
```
Chỉ đạt QC khi giá trị `I:` nằm trong khoảng **`-13.5` đến `-14.5 LUFS`**.

---

## 2. Quy Tắc Xuất File & Dọn Rác Bắt Buộc

- **Chỉ xuất duy nhất file `.mp4`** vào `C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\` (ví dụ `output\Bo-Ve-Som\Bo-Ve-Som-Phan-1.mp4`).
- **Không xuất thumbnail, không xuất file `.txt`/`.wav`/`.json`/`.html`** vào thư mục `output\<Ten-Phim>\` (trừ khi người dùng yêu cầu riêng bằng lời).
- **Tự động xóa sạch toàn bộ thư mục tạm (`_work_tmp\<Ten-Phim>-tX\`)** bao gồm toàn bộ chuỗi frame ảnh, audio trung gian, ảnh contact sheet, ảnh QC và video xem trước ngay sau khi `.mp4` đạt QC.

---

## 3. Bộ Tiêu Chuẩn QC Gate Trước Khi Bàn Giao

Kiểm tra đủ 5 hạng mục sau khi xuất `.mp4` vào `output\<Ten-Phim>\`:
1. **Khớp thời lượng**: `abs(video_duration - audio_duration) <= 0.15s` (kiểm tra bằng `ffprobe`).
2. **Độ ồn chuẩn YouTube**: `Integrated Loudness` trong khoảng `-13.5` đến `-14.5 LUFS`.
3. **Thông số kỹ thuật**: `1920×1080` (hoặc `1080×1920`), `30 fps`, codec `H.264 (yuv420p)`, audio `AAC 48kHz stereo`.
4. **Soi 6 khung hình đại diện**: Trích tạm 6 mốc `5%, 20%, 40%, 60%, 82%, 96%` vào `_work_tmp\...\qc\`, xem bằng `read_file` để đảm bảo không đen màn hình, không lỗi font tiếng Việt, không cháy sáng đèn pin, thẻ lựa chọn rõ nét — rồi xóa sạch ảnh tạm ngay sau khi soi.
5. **Kiểm tra sạch ổ đĩa**: Xác nhận `_work_tmp` đã xóa sạch và thư mục `output\<Ten-Phim>\` chỉ chứa đúng file `.mp4`.
