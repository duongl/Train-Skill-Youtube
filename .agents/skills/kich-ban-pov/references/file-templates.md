# Khuôn Mẫu Bộ File Chuẩn (`kich-ban/<slug>-tX/`)

Tất cả các file dưới đây bắt buộc lưu bằng mã hóa **UTF-8**. Thay `<slug>` bằng tên không dấu liền mạch (ví dụ `bovesom`) và `tX` bằng số tập (`t1`, `t2`, ...).

---

## 1. `00-SERIES-<slug>.md` (Hồ sơ toàn series)

```markdown
# SERIES: <Tên Series> (`<slug>`)

- **Thể loại**: Phim ngắn hoạt hình 3D POV kinh dị tương tác
- **Số phần**: 6 phần (50–80 giây/phần)
- **Vùng miền**: Bắc / Trung / Nam
- **Khung hình mặc định**: 16:9 (hỗ trợ dựng lại 9:16 cho Shorts)
- **Bối cảnh chính**: `phong_ngu`, `cau_thang`, `nha_t1`, `gac_xep`, `mai_ton`, `ngo`

## Luật Của Thực Thể (Bắt buộc giữ nhất quán toàn series)
1. <Luật 1 — ví dụ: Kẻ giả không tự vào nhà được, phải có người trong nhà mời hoặc mở khóa.>
2. <Luật 2 — ví dụ: Dấu hiệu nhận diện người thật (bấm còi 2 tiếng, biệt danh bí mật...).>
3. <Luật 3 — ví dụ: Điểm yếu giải nút ở Phần 5–6.>

## Hồ Sơ Nhân Vật
- **#1 CHINH (<Tên>, <Tuổi>)**: Nhân vật POV. Tay áo mặc định: xanh navy cổ tay đỏ.
- **#2 EM (<Tên>, <Tuổi>)**: Nhân vật phụ cần bảo vệ. Ngoại hình 3D: váy hồng, tóc đen buộc hai bên.
- **#4 BO (<Tên>, ~45 tuổi)**: Người thật ở đầu dây bên kia.
- **#6 QUY (Kẻ giả mạo)**: Ngoại hình giống người thật (áo xanh lá, quần đen), khi lộ diện mắt phát sáng màu tím, cổ vươn dài.

## Bản Đồ 6 Phần & Điểm Lật Kèo
- **Phần 1**: <Tóm tắt> | Lựa chọn cuối: `A` / `B`
- **Phần 2**: <Tóm tắt> | Lựa chọn cuối: `A` / `B`
- **Phần 3** *(Điểm lật 1)*: ...
- **Phần 4**: ...
- **Phần 5** *(Gần cao trào — dùng luật thực thể)*: ...
- **Phần 6** *(Kết cục & giải nút)*: ...
```

---

## 2. `01-SCRIPT-<slug>-tX.txt` (Kịch bản chi tiết)

```text
SERIES: <Tên Series> — PHẦN <X>
THỜI GIAN TRONG PHIM: 22:10 | PIN: 41% -> 40%
ĐỊA ĐIỂM: Nhà ống trong ngõ, Hà Nội | NHÂN VẬT POV: Đức, 16 tuổi
[NẾU X >= 2] KẾT QUẢ BÌNH CHỌN PHẦN <X-1>: <Lựa chọn thắng> (<XX>%) vs <Lựa chọn thua> (<YY>%)

--- CẢNH 1: TẦNG 2 • PHÒNG NGỦ (22:10, 41%) ---
[HÌNH] Nhìn xuống điện thoại trên tay phải có tin nhắn của Bố: "Tắc ở Pháp Vân con à, 11h bố mới về".
[SFX] Mưa rơi ngoài cửa sổ song sắt.
[V001 | CHINH | #1] Mẹ về quê ăn giỗ, bố nhắn tắc đường ở Pháp Vân, mười một giờ mới về.

[HÌNH] Ngẩng lên nhìn cửa sổ song sắt, phía dưới ngõ có ánh đèn xe tắt phụt.
[SFX] Tiếng xe Honda Wave tắt máy + gạt chân chống lạch cạch.
[V002 | CHINH | #1] Tiếng xe Wave của bố. Cái tiếng lạch cạch ấy không lẫn đi đâu được.
[PAUSE] 3.0s

...
--- KẾT PHẦN <X>: THẺ LỰA CHỌN ---
TIÊU ĐỀ THẺ: PHẦN <X> • BẠN CHỌN GÌ?
LỰA CHỌN 1 (XANH): MỞ CỬA CHO BỐ
LỰA CHỌN 2 (ĐỎ): KÉO EM LÊN GÁC
```

---

## 3. `02-GIONG-<slug>.txt` (Bảng phân giọng)

```text
BẢNG PHÂN GIỌNG SERIES: <Tên Series>
Vùng giọng: Miền Bắc (ElevenLabs / TTS tiếng Việt)

#1 | CHINH | Đức (16 tuổi) | Nam thiếu niên, tự nhiên, hơi căng thẳng | Vai chính kể chuyện & thoại
#2 | EM    | Su (7 tuổi)   | Bé gái, trong trẻo, ngây thơ            | Em gái
#4 | BO    | Bố thật (45t) | Nam trung niên trầm ấm, lo lắng         | Nghe qua điện thoại (có filter phone)
#6 | QUY   | Kẻ giả bố     | Dùng CÙNG tông giọng #4 nhưng chậm hơn 5%, đều giọng, hơi rợn (thêm chút reverb/echo sau cửa)
```

---

## 4. `02-VOICE-<slug>-tX.txt` (Danh sách khối thoại chuẩn)

Mỗi dòng đúng 1 khối thoại theo định dạng `V### | VAI | Nội dung đọc`:
```text
V001 | CHINH | Mẹ về quê ăn giỗ, bố nhắn tắc đường ở Pháp Vân, mười một giờ mới về.
V002 | CHINH | Tiếng xe Wave của bố. Cái tiếng lạch cạch ấy không lẫn đi đâu được.
V003 | QUY | Đức ơi, mở cửa cho bố. Bố quên chìa.
```

---

## 5. `02-VOICE-DGT-<slug>-tX.txt` (Cho tool TTS batch đánh số giọng)

Mỗi dòng tương ứng đúng thứ tự `1..N` với `02-VOICE`, có tiền tố `#<id>`:
```text
#1 Mẹ về quê ăn giỗ, bố nhắn tắc đường ở Pháp Vân, mười một giờ mới về.
#1 Tiếng xe Wave của bố. Cái tiếng lạch cạch ấy không lẫn đi đâu được.
#6 Đức ơi, mở cửa cho bố. Bố quên chìa.
```

---

## 6. `02-VOICE-MAP-<slug>-tX.txt` (Ánh xạ file `1.mp3..N.mp3` ↔ `V###`)

```text
1 | V001 | CHINH | #1
2 | V002 | CHINH | #1
3 | V003 | QUY | #6
```

---

## 7. `02-VOICE-TRON-<slug>-tX-<VAI>.txt` (File tách theo nhân vật cho TTS thủ công)

Tạo riêng cho từng vai xuất hiện trong tập (`CHINH`, `EM`, `BO`, `QUY`, ...) và 1 file tổng hợp `02-VOICE-TRON-<slug>-tX-KICHBAN.txt`:
- Trong file riêng từng vai (ví dụ `02-VOICE-TRON-bovesom-t1-CHINH.txt`):
```text
V001: Mẹ về quê ăn giỗ, bố nhắn tắc đường ở Pháp Vân, mười một giờ mới về.
V002: Tiếng xe Wave của bố. Cái tiếng lạch cạch ấy không lẫn đi đâu được.
```
- Trong file `KICHBAN`: liệt kê toàn bộ `V001..V###` theo thứ tự kèm tên vai để đối chiếu khi đặt tên `V001.mp3..V###.mp3`.

---

## 8. `03-HINH-<slug>-tX.md` (Kế hoạch hình ảnh / 3D Storyboard)

Chia nhỏ tập thành **20–28 shot** (`s001..s028`) để khung hình chuyển động liên tục mỗi 2–4 giây, không bị đứng hình:

```markdown
# KẾ HOẠCH HÌNH ẢNH 3D — <Tên Series> Phần <X>

| Shot | Gắn Voice | Bối cảnh | HUD (Giờ / Pin / Vị trí) | Camera POV & Chuyển động | Tay POV & Đạo cụ | Nhân vật & Ánh sáng | SFX |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| s001 | V001 | `phong_ngu` | `22:10 \| 41% \| TẦNG 2 • PHÒNG NGỦ` | Nhìn cúi xuống điện thoại, hơi lắc nhịp thở | Tay phải cầm ĐT hiện tin nhắn Bố | Bé Su nằm ngủ đúng đầu lên gối trên giường góc phải; đèn phòng tối mờ | mưa rơi đêm |
| s002 | V002 | `phong_ngu` | `22:10 \| 41% \| TẦNG 2 • PHÒNG NGỦ` | Quay trái nhìn qua song sắt cửa sổ xuống ngõ | Tay phải hạ nhẹ ĐT (22:10) | Mưa tạt ngoài cửa sổ, ánh đèn xe tắt dưới ngõ | tiếng xe Wave + gạt chân chống |
```

---

## 9. `04-THUMB-<slug>-tX.txt` (Thiết kế Thumbnail)

```text
TEXT THUMBNAIL: ĐỪNG MỞ CỬA
TỪ TÔ MÀU VÀNG: MỞ
KHUNG HÌNH 3D MẶC ĐỊNH: Shot s019 — Khe cửa cuốn hé mở, kẻ giả bố ngồi bệt ngoài nền gạch, đôi mắt tím phát sáng nhìn thẳng vào nhà, chùm đèn pin rọi thẳng vào giữa, hai tay POV cầm đèn pin và điện thoại ở tiền cảnh.

PROMPT TẠO ẢNH AI (Google Flow / Imagen — 16:9, không kèm chữ):
3D cel-shaded cartoon horror scene, thick black outlines, first-person POV fisheye lens inside a dark Vietnamese tube house living room with checkered tile floor, red Honda Wave motorbike on left, metal rolling shutter half-open in front, creepy stylized low-poly dad sitting cross-legged under the shutter with glowing purple eyes staring straight into camera, flashlight beam spotlight from POV left hand, right hand holding glowing smartphone, moody horror lighting, no text, 16:9
```

---

## 10. `05-TIEU-DE-<slug>-tX.txt` (Metadata xuất bản)

```text
TIÊU ĐỀ ĐỀ XUẤT:
1. Mở cửa cho bố hay kéo em lên gác? 😱 | Bố Về Sớm P1 (POV)
2. Bố nhắn tắc đường nhưng đã đứng ngoài cửa... 😱 #shorts

MÔ TẢ:
<2-3 dòng dẫn chuyện gây tò mò + kêu gọi bình chọn cho Phần tiếp theo>

HASHTAG:
#hoathinh3d #kinhdi #POV #banchongi #phimngan3d

BÌNH LUẬN GHIM (THU VOTE):
Nếu là Đức lúc này, bạn chọn phương án nào? Comment ngay để quyết định diễn biến Phần 2 nhé!
1️⃣ MỞ CỬA CHO BỐ
2️⃣ KÉO EM LÊN GÁC
```

---

## 11. `PAUSE-<slug>-tX.txt` (Bản đồ khoảng lặng)

Đúng 1 dòng duy nhất, phân tách bằng dấu phẩy, đơn vị giây:
```text
V002:3.0,V003:2.0,V004:3.0,V006:2.0,V007:2.0,V011:1.5,V013:1.5
```
