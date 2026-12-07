# Đặc Tả Kịch Bản Kể Chuyện, Ngữ Pháp Cắt Cảnh & Âm Thanh Tách Lớp

## 1. Cấu Trúc Kịch Bản & Nhịp Kể Chuyện

### 1.1. Công thức Mở Đầu (0–30 giây)
1. **Câu hỏi gây sốc / nghịch lý (3–4s)**: Đặt vấn đề bằng câu hỏi đánh thẳng vào cảm xúc cốt lõi.
2. **Câu chốt ngắn (`0.35s` pause trước câu chốt + Sub-bass Boom)**: Chốt dứt khoát trong 2–6 từ.
3. **Tóm tắt hành trình 3 hồi (15–20s)**: Điểm mặt các mốc cao trào nhất bằng những cảnh cắt nhanh `2.0–3.0s/shot`.
4. **Cảnh mở đầu chia đôi biểu tượng (Visual Split Reveal — Không cần chữ thừa)**: Dựng hình ảnh tương phản 2 mặt/2 thời kỳ/2 thế lực đối đầu được trau chuốt ánh sáng & biểu cảm (giọng đọc nêu tên nhân vật là đủ, không cần chèn banner chữ lớn che hình trừ khi thật sự là vật thể trong bối cảnh).

### 1.2. Nhịp Câu & Khoảng Lặng Chuẩn
- **Độ dài câu**: `7–11 từ` mỗi khối thoại để giọng đọc nhanh, gọn, sắc (tốc độ mục tiêu `220–240 âm tiết/phút`, tương ứng `speed = 1.05–1.12` trên OmniVoice).
- **Khoảng lặng (Pause Grammar)**:
  - Câu nối tiếp bình thường: `0.15–0.25s`.
  - Trước câu chốt / cú ngoặt: `0.35–0.50s`.
  - Chuyển chương (đi kèm Dip-to-Black): `1.40–1.80s`.

---

## 2. Quy Tắc "Nói Gì Chiếu Đó — Bối Cảnh Có Thật, Chung Khung Cảnh & Focus Hành Động"

Tuyệt đối KHÔNG để một nhân vật đứng yên lẻ loi trên nền trơn trống trải. Mọi phân đoạn đều phải:
- **Gắn với một địa điểm có thật/liên quan** (đền đài, đường phố, làng quê, khu rừng, con thuyền...) có đủ kiến trúc, thiên nhiên và chiều sâu 3 lớp — chỉ dùng nền giấy da ngắn khi vẽ bản đồ/lộ trình.
- **Đưa mọi nhân vật được nhắc tới vào CHUNG khung cảnh** (ví dụ: nhắc tới người Ai Cập cổ, các vị thần đồng hành, dân làng hay nhân chứng → cho họ đứng chung bối cảnh và tương tác ánh mắt/cử chỉ với nhân vật chính).
- Mỗi khi lời kể nhắc tới một **hành động vật lý hoặc bước ngoặt** (ví dụ: *đâm kiếm vào Ares*, *mở hộp Pandora*, *nắm chặt tay kìm cơn giận*, *liếc cười khẩy*), bắt buộc chuyển ngay sang chuỗi cắt cảnh minh họa hành động:

### Mẫu 6-Shot Hành Động Đỉnh Cao (Trích chuẩn từ cảnh đâm Ares)
1. **Establishing Wide (`2.0s`)**: Toàn cảnh chiến trường/bối cảnh + 2 nhân vật đối đầu + hạt môi trường (lửa/mưa/tuyết).
2. **Punch-In Action Clash (`2.5s`)**: Cắt cận nửa thân trên, vung vũ khí chạm nhau + **Impact Flash** + **Camera Shake**.
3. **Focused Thrust (`3.0s`)**: Đổi góc trực diện rõ hành động trọng tâm (lưỡi kiếm xuyên thẳng vào mục tiêu) + chuyển biểu cảm nạn nhân từng bước.
4. **Cause/Effect Cutaway Insert (`2.0s`)**: Cắt sang vật thể nguyên nhân/hệ quả (hộp Pandora mở nắp, bàn tay siết nắm đấm, vệt máu nhỏ xuống nền).
5. **Extreme Close-Up Reaction (`2.5s`)**: Cực cận gương mặt nạn nhân/nhân vật chính (lửa trên đầu tắt hóa khói, miệng há chữ `O`, mắt mở trừng).
6. **Macro Symbolic Detail (`2.0s`)**: Cận sát chi tiết biểu tượng (cánh tay quấn xích nắm chuôi kiếm, vết sẹo đỏ) rồi Dip-to-Black sang chương tiếp theo.

---

## 3. Kiến Trúc 3 Luồng Âm Thanh Tách Biệt (Strict Stem Separation)

Bắt buộc giữ **3 file âm thanh tách rời hoàn toàn** trong `_work_tmp/<Ten-Phim>/` trước bước xuất `.mp4` cuối cùng:

| Stem | Nguồn tạo | Vai trò & Tiêu chuẩn kỹ thuật |
| :--- | :--- | :--- |
| **`voice_only.wav`** | **Mặc định chính thức**: `edge-tts` giọng **`vi-VN-NamMinhNeural`** (`rate="+8%"`, `scripts/narrate_default_voice.py`)<br>*(Tùy chọn clone giọng: `scripts/narrate_omnivoice.py`)* | **CHỈ giọng kể chuyện sạch 100%, tuyệt đối không có SFX hay nhạc nền.** Mono 48kHz, lọc `highpass=75Hz`, tăng ấm `145Hz (+2.5dB)` và độ rõ `3.4kHz (+2.0dB)`, nén broadcast `ratio=3.2`, `LRA 4 LU`, `-15 LUFS`. Dùng trực tiếp để xuất đường bao `lipSyncRms30fps` điều khiển miệng nhân vật. |
| **`sfx_track.wav`** | Kho SFX/Foley thu âm thật (`assets/sfx/`, CC0/royalty-free) hoặc [build_sfx_track.py](../scripts/build_sfx_track.py) | Chỉ chứa tiếng động đồng bộ mốc hành động trong `voice_timeline.json`. **BẮT BUỘC chống chói tai**: cấm sóng sin thô `800Hz–4kHz`, chạy lọc `lowpass=4800Hz`, cắt `-3.5dB` @ `1.2kHz` & `-5.5dB` @ `2.4kHz`, giới hạn peak `-6dB`, giữ âm lượng trộn ở mức dịu (`volume=0.35`, thấp hơn giọng kể `-10 đến -14 dB`) và sidechain ducking nhẹ dưới giọng đọc. |
| **`bgm_track.wav`** | Nhạc nền sử thi / tâm trạng không bản quyền | Đặt mức `-24 dB` và áp dụng `sidechaincompress` theo `voice_only.wav` để tự hạ nhẹ `-4 dB` mỗi khi giọng đọc vang lên, nâng nhẹ ở khoảng nghỉ chuyển chương `1.5s`. |

### Lệnh hòa trộn 3 stem & xuất DUY NHẤT `.mp4` cuối cùng
```powershell
ffmpeg -y ^
  -framerate 30 -i "_work_tmp/<Ten-Phim>/frames/frame_%06d.png" ^
  -i "_work_tmp/<Ten-Phim>/voice_only.wav" ^
  -i "_work_tmp/<Ten-Phim>/sfx_track.wav" ^
  -i "_work_tmp/<Ten-Phim>/bgm_track.wav" ^
  -filter_complex "[3:a]volume=0.15[bgm];[bgm][1:a]sidechaincompress=threshold=0.03:ratio=4:attack=25:release=250[bgmd];[2:a]volume=0.36[sfxraw];[sfxraw][1:a]sidechaincompress=threshold=0.04:ratio=2.5:attack=10:release=180[sfx];[1:a][sfx][bgmd]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=7[aout]" ^
  -map 0:v -map "[aout]" ^
  -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 ^
  -c:a aac -ar 48000 -ac 2 -b:a 192k -movflags +faststart ^
  "C:\Users\ASUS\Downloads\Train Skill Youtube\output\<Ten-Phim>\<Ten-Phim>.mp4"
```
Ngay sau khi kiểm tra QC file `.mp4` xong, xóa toàn bộ `_work_tmp/<Ten-Phim>/` theo quy tắc `AGENTS.md`.
