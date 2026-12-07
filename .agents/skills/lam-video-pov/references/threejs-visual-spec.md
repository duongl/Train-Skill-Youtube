# Đặc Tả Đồ Họa Three.js & Hệ Thống 16 Bối Cảnh Việt

## 1. Quy Chuẩn Thẩm Mỹ ("Toon Viền Đen + Mắt Cá + Tay POV")

### 1.1. Toon Shading + Viền Đen Đậm
- Sử dụng `THREE.MeshToonMaterial` kết hợp `gradientMap` 4 nấc (`DataTexture` 4×1 với `NearestFilter`, `generateMipmaps = false`) để tạo mảng sáng tối sắc nét như hoạt hình 2D/3D cel-shaded.
- **Viền đen (Inverted-Hull Outline)**: Mọi mesh quan trọng (nhân vật, đồ nội thất, cửa, tay POV, điện thoại) đều gắn thêm 1 mesh con clone geometry, `scale(1.03–1.06)`, vật liệu `MeshBasicMaterial({ color: 0x050505, side: THREE.BackSide })`.
- Với tường phẳng hoặc cạnh sắc (cửa sổ song sắt, cửa cuốn, khung giường), kết hợp `THREE.EdgesGeometry` + `THREE.LineSegments` màu `#080808` để đường nét kiến trúc thật gọn.

### 1.2. Camera POV Mắt Cá & Nhịp Thở
- **FOV**: `82°–90°` (`PerspectiveCamera`) cho cảm giác mắt cá góc rộng, hơi nén phối cảnh không gian hẹp.
- **Độ cao tầm mắt (Eye Level — rất dễ sai!)**:
  - Đứng: `y = 1.55m` (nhân vật thiếu niên) đến `1.62m` (người lớn).
  - Ngồi / cúi trên gác xép trần thấp: `y = 0.85m – 1.05m` (tuyệt đối không để camera chạm trần!).
- **Chuyển động tự nhiên**:
  - Đứng yên: dao động nhịp thở nhẹ `sin(t * 2.1) * 0.008` trên trục `y`.
  - Đi bộ / chạy cầu thang: bobbing `sin(t * 9.0) * 0.035` + nghiêng đầu nhẹ `roll = sin(t * 4.5) * 0.02`.
  - Quay đầu hoảng hốt / giật mình: dùng hàm easing nhanh (`easeOutCubic`, `0.25s–0.45s`) kèm rung camera nhẹ (`trauma * sin(t * 60)`).

### 1.3. Đôi Tay POV & Đạo Cụ Gắn Camera
Gắn 1 `THREE.Group` tên `povRig` làm con trực tiếp của `camera`:
- **Tay áo chuẩn kênh**: Hình trụ bọc viền đen, màu mặc định xanh navy `#162647` + cổ tay đỏ `#b81d24` + bàn tay tròn màu da `#e5b899`.
- **Tay trái (đèn pin / cầm vật)**:
  - Đặt lệch trái dưới (`x ≈ -0.34, y ≈ -0.28, z ≈ -0.52`).
  - Gắn `SpotLight` chiếu ra phía trước.
  - **Chống lóa trắng mặt**: Giữ `intensity` vừa phải (`1.6–2.4`, `penumbra = 0.35`, `angle = 0.36`, `decay = 1.8`). Khi rọi gần mặt nhân vật (`distance < 2.2m`), tự động hạ cường độ đèn pin xuống `45%–60%` để không cháy trắng chi tiết mắt/miệng.
- **Tay phải (điện thoại thông minh)**:
  - Đặt lệch phải dưới (`x ≈ 0.28, y ≈ -0.24, z ≈ -0.48`).
  - Màn hình điện thoại vẽ bằng `CanvasTexture` cập nhật động theo `timeSec`:
    - Chế độ màn hình khóa: giờ thực (`22:10` → `22:14`).
    - Chế độ tin nhắn: bong bóng chat xám/xanh rõ chữ (ví dụ: `"Tắc ở Pháp Vân con à, 11h bố mới về"`).
    - Chế độ cuộc gọi: tên người gọi (`"Bố"`), vòng sóng âm, nút nghe/tắt.

### 1.4. Nhân Vật 3D Tối Giản & Biến Dạng Kinh Dị
- Cấu trúc lắp ghép bằng hình học cơ bản (`SphereGeometry`, `CapsuleGeometry`, `CylinderGeometry`) có viền đen:
  - Đầu hơi lớn kiểu hoạt hình (`r ≈ 0.19m`), tóc mũ chụp màu đen `#111111`.
  - Đôi mắt hình bầu dục trắng to, đồng tử đen nhỏ tạo vẻ ngây ngô/lo âu.
- **Trạng thái Thực Thể / Kẻ Giả Mạo lộ mặt**:
  - Đồng tử phát sáng **màu tím ma quái (`#a855f7` / `#c084fc`)** với vật liệu `MeshBasicMaterial` (không phụ thuộc ánh sáng tối).
  - Cổ có thể kéo dài (`neck.scale.y` tăng từ `1.0 → 3.8`) hoặc ngoẹo góc phi tự nhiên (`35°–60°`).
  - Bóng đen phóng đại hắt lên tường phía sau + lao nhanh vào sát camera ở cú hù đỉnh điểm.

---

## 2. Bản Thiết Kế 16 Bối Cảnh Việt Nam Chuẩn

| Mã | Kiến trúc & Đạo cụ nhận diện bắt buộc | Bảng màu & Ánh sáng |
| :--- | :--- | :--- |
| `nha_t1` | Nhà ống hẹp (`4m × 7m`), nền gạch men caro xám-trắng, cửa cuốn sắt xám có thể kéo hé khe đáy, xe Honda Wave đỏ dựng sát tường trái, quạt cây xanh, lịch treo tường đỏ `"14 THỨ BẢY"` | Tường vàng kem tối `#3a3629`, tối om khi tắt đèn, đèn pin rọi tròn lên cửa cuốn |
| `phong_ngu` | Phòng `3.6m × 4.2m`, sàn gỗ nâu, giường gỗ sát tường trái có chăn gối hồng/trắng, tủ quần áo gỗ nâu đậm, bàn học có màn hình PC, quạt trần 3 cánh màu xanh ngọc, cửa sổ song sắt đen bên trái nhìn ra mưa | Tường xanh xám `#36424a`, ánh trăng/đèn đường lạnh lọt qua song sắt + hạt mưa rơi |
| `cau_thang` | Cầu thang hẹp (`1.1m`) bậc đá/gỗ, tay vịn tối màu, tường vàng ẩm mốc, khung cửa hé sáng tầng dưới | Ánh đèn cầu thang vàng đục `#c49a3a` yếu ớt, nhiều góc khuất |
| `gac_xep` | Trần thấp (`1.85m`), sàn gỗ tối, **nắp sàn hình chữ nhật màu đen mở xuống tầng dưới** (không có khóa), ô cửa sổ nhỏ có lưới sắt vuông nhìn ra mái tôn, dây phơi quần áo | Rất tối, ánh đèn pin dịu + ánh sáng từ màn hình điện thoại |
| `mai_ton` | Mái tôn lượn sóng nghiêng, đường ống nước, bầu trời đêm mây xám, ánh đèn phố xa, mưa rơi xiên | Xanh đêm `#121b2b`, tia chớp lóe trắng ngắn `0.15s` |
| `bep` | Quầy bếp gạch ngang, tủ lạnh xám bên trái, nồi cơm điện, lò vi sóng, bàn ăn tiền cảnh có cốc nước (chứa răng giả / vật chứng), kệ gia vị trên tường | Tường vàng xám, đèn pin chiếu thẳng lưng nhân vật đang đứng quay mặt vào bếp |
| `nha_ve_sinh` | Tường gạch men ô vuông nhỏ, bồn rửa mặt, gương treo tường có vết nứt/hơi nước, cửa nhựa khép hờ | Đèn trắng lạnh `#cfe6ff` nhấp nháy tắt mở |
| `ngo` | Ngõ nhỏ rộng `2.5m`, nhà ống san sát hai bên, cửa sắt khóa xích, cột điện có dây rối, vũng nước phản chiếu ánh đèn vàng | Đèn đường vàng cam ở đầu ngõ, phần sâu tối đen |
| `nha_que` | Nhà 3 gian tường vôi cũ, cửa gỗ 2 cánh then cài, giường phản + màn tuyn, bàn thờ gỗ | Ánh đèn vàng mờ + bóng cây ngoài sân hắt qua cửa |
| `goc_da` | Thân cây đa lớn có rễ buông, giếng xây gạch tròn, lối mòn đất, bụi chuối | Sương mù xanh đen (`FogExp2`), ánh trăng lạnh |
| `bo_song` | Bờ kè bậc thang ngập nước, mặt nước gợn sóng tối, chiếc thuyền/xuồng buộc dây, nhà xa ngập mái | Mưa lớn, mặt nước phản quang đèn pin |
| `hanh_lang` | Hành lang dài đối xứng với dãy cửa phòng đánh số (`501`, `502`...), đèn tuýp trần chạy dọc, hộp báo cháy đỏ | Đèn huỳnh quang xanh lục nhạt, khói xám nhẹ (nếu cảnh cháy) |
| `chung_cu` | Căn hộ mini 1 phòng, cửa thép khóa chốt, khói luồn qua khe dưới cửa, ánh đỏ đèn báo cháy nhấp nháy | Ánh đỏ báo cháy `#ff2a2a` luân phiên bóng tối |
| `benh_vien` | Giường inox đánh số (`GIƯỜNG 04`), rèm vải xanh kéo dở, cây truyền dịch, tủ đầu giường, cửa ra hành lang | Xanh lạnh bệnh viện `#243840`, ánh đèn hành lang hắt vào |
| `lop_hoc` | Bảng xanh phấn trắng, 2 dãy bàn ghế gỗ, quạt trần, cửa sổ song sắt dọc hành lang, đồng hồ treo tường | Xanh xám u ám, đèn tắt toàn trường |
| `san_truong` | Sân bê tông rộng, cột cờ giữa sân, dãy phòng học 2 tầng tối om, cổng sắt khóa | Đêm xanh đen, ánh đèn bảo vệ xa |

---

## 3. Lớp Phủ Giao Diện (HTML/Canvas Overlay)

1. **HUD Góc Trên Trái**:
   - Dòng 1: `22:10  🔋41%` (font sans đậm `15px`, màu trắng, bóng đen nhẹ).
   - Dòng 2: Viên thuốc nền `rgba(10,12,16,0.78)`, bo tròn `6px`, chấm tròn đỏ `#ef4444` + chữ in hoa trắng `TẦNG 2 • PHÒNG NGỦ`.
   - Thẻ mở đầu Phần 1 (giây `0.0–3.2s`): Tên phim + giờ (`BỐ VỀ SỚM • 22:10`), địa điểm, tên & tuổi nhân vật POV.
2. **Phụ Đề Dưới Giữa**:
   - Vị trí: cách đáy `8%` (16:9) hoặc `18%` (9:16 để tránh UI TikTok/Shorts).
   - Font: Bold Italic không chân (`Be Vietnam Pro` / `Montserrat` / `Arial`), trắng `#ffffff`, `text-stroke` đen dày (`4–5px`) + `drop-shadow`.
   - Không vượt quá 2 dòng; tự xuống dòng mềm theo từ.
3. **Đoạn Mở Đầu 6 Giây (Cho Tập `>= 2`)**:
   - `0.0s–2.6s`: Tiêu đề góc trên trái mờ `Người xem bình luận`, 5 bong bóng bình luận trắng (có chấm avatar màu + text ngắn kiểu khán giả thật) lần lượt bay vào giữa màn hình trên nền phim làm mờ tối.
   - `2.6s–5.6s`: Thẻ `Phần X đi theo` + badge đỏ chữ trắng tên nhánh thắng + 2 thanh tiến trình ngang (Xanh lá / Đỏ) chạy animation tới đúng tỉ lệ `%` (ví dụ `32%` vs `68%`).
   - `5.6s–8.0s`: Vào cảnh 1 kèm thẻ xanh trên cùng giữa màn hình: `BẠN ĐÃ CHỌN` / `<TÊN LỰA CHỌN>`.
4. **Thẻ Lựa Chọn Cuối Tập (4 Giây Cuối)**:
   - Nền khung hình cuối đóng băng, làm mờ `blur(8px)` + tối `rgba(0,0,0,0.58)`.
   - Tiêu đề vàng `#facc15` in hoa: `PHẦN X • BẠN CHỌN GÌ?`.
   - Nút 1: Nền xanh lá `#3ca34b`, viền trắng `2px`, bo tròn `10px`, chữ trắng đậm.
   - Nút 2: Nền đỏ `#cc3b3b`, viền trắng `2px`, bo tròn `10px`, chữ trắng đậm.
   - Đồng hồ đếm ngược tròn nhỏ (`3` → `2` → `1`) ở dưới nút 2.

---

## 4. Checklist 5 Lỗi 3D Bắt Buộc Soi Ở Bước Contact Sheet

1. **Nhân vật lệch nội thất**: Nhân vật nằm trên giường nhưng đầu rơi khỏi gối hoặc xuyên thành giường → kiểm tra tọa độ gối (`pillow.position`) và đặt đầu nhân vật trùng tâm gối.
2. **Camera quá cao hoặc xuyên tường**: Trong phòng ngủ/gác xép, góc máy quá cao sát trần quạt → hạ `camera.position.y` xuống tầm mắt thật và kiểm tra khoảng cách tới tường (`>= 0.35m`).
3. **Đèn pin cháy sáng mặt nhân vật**: Mặt nhân vật bị loá thành mảng trắng mất nét mắt/miệng → giảm `SpotLight.intensity` khi chiếu gần hoặc tách 1 đèn dịu cho khuôn mặt.
4. **Đạo cụ không khớp kiến trúc**: Kịch bản tả nhìn qua ô thoáng/khe cửa nhưng mô hình 3D không có khe hở → đồng bộ trực tiếp mô hình cửa (kéo hé cửa cuốn hoặc mở khe cửa).
5. **Chữ phụ đề / HUD bị che ở 9:16**: Khi dựng dọc Shorts, kiểm tra safe-zone trên (tránh 12%), dưới (tránh 18%), phải (tránh 14% cho nút like/comment).
