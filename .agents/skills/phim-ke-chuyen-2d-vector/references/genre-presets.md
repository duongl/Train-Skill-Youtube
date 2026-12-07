# Bộ 6 Preset Thể Loại Đa Chủ Đề (`phim-ke-chuyen-2d-vector`)

Cùng một engine 2D Vector (rig phân khớp, 5 biểu cảm toàn mặt, chớp/liếc mắt, lip-sync từ `voice_only.wav`, nút gạch nét đứt, sương mù 4 lớp, 5 kiểu tan biến, DOF blur, Rim Light, camera pan/zoom/shake, chuyển cảnh mờ đen), chỉ cần nạp đúng **Preset Thể Loại** dưới đây là dựng chuẩn ngay cho bất kỳ chủ đề nào:

---

## 1. Thần Thoại & Lore Game Sử Thi (`mythology-epic`)
- **Phạm vi**: Thần thoại Hy Lạp, Bắc Âu, Ai Cập, Nhật Bản, Trung Hoa, Ấn Độ; tiểu sử nhân vật/lore game (*God of War, Elden Ring, Black Myth: Wukong...*).
- **Bảng màu & Ánh sáng**: Cam lửa chiến trường `#9a3412`, vàng Olympus `#ca8a04`, xanh tuyết phương Bắc `#94a3b8`. Rim Light cam lửa (`#ff922b`) hoặc xanh băng (`#bae6fd`).
- **Sương mù & Khí quyển**: Khói chiến trường xám nâu (`#78716c`) + tàn lửa bay lên, hoặc sương tuyết trắng (`#e2e8f0`) + God-Rays bình minh.
- **Đạo cụ & Trang phục**: Giáp trụ, áo choàng, kiếm/rìu/búa/giáo, dây xích, đền đá cột tròn, núi tuyết.
- **VFX đặc trưng**: Vết nứt bầu trời (`createSkyRift`), xoay vũ khí 360° (`createFireWhirlwind`), sóng xung kích (`createShockwave`), đập nổ mảnh vỡ (`createSmashExplosion`), tan biến hạt sáng / lửa tắt hóa khói.
- **Chế độ Nút Gạch / Sơ Đồ**: Giấy da cổ (`#ebd9a7`), phả hệ các vị thần (mũi tên nét đứt `CRONOS → ZEUS`), bản đồ hành trình vòng cung nét đứt đỏ.
- **Giọng đọc & SFX**: Giọng nam trầm hùng, nhịp nhanh dứt khoát (`speed ~1.08`), SFX va chạm kim loại, sấm sét, lửa cháy, trống sử thi.

---

## 2. Cổ Tích Việt Nam & Văn Hóa Dân Gian Thế Giới (`folktale-world`)
- **Phạm vi**: Cổ tích Việt Nam (*Tấm Cám, Thạch Sanh, Sơn Tinh Thủy Tinh, Chử Đồng Tử, Sự tích Trầu Cau...*), truyện dân gian Nhật (*Momotaro, Yuki-onna*), cổ tích Grimm, Nghìn Lẻ Một Đêm.
- **Bảng màu & Ánh sáng**: Xanh tre/đồng lúa `#3f6212`, vàng nắng chiều `#d97706`, nâu gỗ mái đình `#78350f`, xanh lam phép thuật `#38bdf8`. Rim Light vàng nắng ấm (`#fde047`) hoặc ánh phép thuật (`#7dd3fc`).
- **Sương mù & Khí quyển**: Sương sớm ven sông / mây núi bồng bềnh (`#f1f5f9`), tia nắng xiên qua tán đa (God-Rays vàng nhạt), hoa/lá bay nhẹ.
- **Đạo cụ & Trang phục**: Áo tứ thân, áo bà ba, khăn đóng, nón lá, mái đình cong, cây đa, giếng làng, cung điện cổ, cây đàn thần, niêu cơm, cung tên.
- **VFX đặc trưng**: Phép biến hình (bùng cụm mây sáng `createAshBurst` màu vàng/trắng rồi đổi tạo hình nhân vật), tan biến thành bụi vàng (`createParticleDissolve` màu `#fef08a`), sóng nước dâng, hào quang thần tiên.
- **Chế độ Nút Gạch / Sơ Đồ**: Cuộn giấy cổ giải thích nguồn gốc báu vật / sơ đồ mối quan hệ nhân vật / bản đồ hành trình vượt núi qua sông.
- **Giọng đọc & SFX**: Giọng ấm áp giàu cảm xúc, nhịp vừa (`speed ~1.00–1.04`), SFX sáo trúc/đàn tranh nền nhẹ, tiếng suối chảy, tiếng chim, tiếng phép thuật lung linh.

---

## 3. Truyền Thuyết Đô Thị (`urban-legend`)
- **Phạm vi**: Truyền thuyết đô thị Nhật Bản (*Kuchisake-onna, Teke Teke, Ga Kisaragi, Thang máy sang thế giới khác*), Hàn Quốc, Mỹ (*Backrooms, SCP*), Việt Nam (*chung cư cũ, đường đèo đêm, phòng trọ số...*).
- **Bảng màu & Ánh sáng**: Xanh đêm bê tông `#1e293b`, ánh đèn huỳnh quang xanh lạnh `#94a3b8` chớp tắt, đỏ cảnh báo `#dc2626`. Rim Light xanh lạnh (`#60a5fa`) hoặc đỏ đèn exit (`#f87171`).
- **Sương mù & Khí quyển**: **Sương mù 4 lớp dày đặc (`density 1.0–1.2`)**, mưa rơi xiên có motion blur, vệt sáng đèn đường cô độc, vignette viền tối mạnh (`0.68`).
- **Đạo cụ & Trang phục**: Áo khoác đô thị, điện thoại phát sáng, hành lang chung cư, cửa thang máy, sân ga vắng, cột đèn đường, bảng biển báo, khung hình CCTV góc máy cố định.
- **VFX đặc trưng**: Hắc ám lan từ khóe mắt, cột bóng đen trồi lên, nhân vật hiện/biến mất theo nhịp đèn chớp tắt (`flicker`), rung camera nhẹ khi giật mình, cắt cận mắt trợn trắng đột ngột.
- **Chế độ Nút Gạch / Sơ Đồ**: Sơ đồ quy tắc sinh tồn (đánh số đỏ `1, 2, 3` với nét đứt — ví dụ *"Luật đi thang máy 10 tầng"*), bản đồ tuyến tàu/con hẻm.
- **Giọng đọc & SFX**: Giọng trầm thấp chậm hơn chút (`speed ~0.96–1.02`), tăng khoảng nghỉ hồi hộp (`0.45–0.70s`), SFX tiếng đèn huỳnh quang rè, bước chân vang hành lang, tiếng thang máy *ding*, sub-bass drone nặng.

---

## 4. Ma Cương Thi Trung Quốc & Ma Đài Loan / Á Đông (`asian-horror`)
- **Phạm vi**: Cương thi nhà Thanh, Đạo sĩ Mao Sơn, cổ trấn/nghĩa trang Trung Hoa; ma Đài Loan (*Hồng Y Tiểu Nữ Hài / Cô Bé Áo Đỏ, Quỷ Đả Tường, bệnh viện bỏ hoang, nghi lễ Tống Nhục Tông, ma đường núi Đài Loan*).
- **Bảng màu & Ánh sáng**: **Xanh lục âm u nghĩa trang (`#14532d` / `#4ade80`)**, đỏ đèn lồng giấy (`#b91c1c`), vàng bùa chú (`#facc15`), xám đá cổ. Rim Light xanh ma quái (`#86efac`) hoặc đỏ đèn lồng (`#ef4444`).
- **Sương mù & Khí quyển**: **Sương mù xanh lục nhạt (`#bbf7d0` / `#6ee7b7`)** trôi dày sát mặt đất (tầng Mid-Fog + FG Haze dày), khói hương bay uốn lượn, trăng tròn mờ sau mây.
- **Đạo cụ & Trang phục**:
  - *Cương thi*: Mũ quan nhà Thanh có tua đỏ, áo bào xanh đen thêu vuông trước ngực, 2 tay giơ thẳng phía trước nhảy theo nhịp, **bùa vàng dán trán** (`#facc15` có nét vẽ chu sa đỏ).
  - *Đạo sĩ*: Áo vàng bát quái, kiếm gỗ đào, chuông đồng, bát gạo nếp.
  - *Ma Đài Loan*: Váy đỏ cũ, rừng núi sương dày, miếu nhỏ ven đường, đèn lồng trắng/đỏ, nhà cổ gạch đỏ.
- **VFX đặc trưng**: **Bùa chú & Trận đồ Bát Quái phát sáng (`createTalismanSealBurst`)** — lá bùa bay tới dán trán bùng vòng sáng vàng + tia lửa đẩy lùi cương thi; hồn ma tan biến thành khói lạnh (`createParticleDissolve` màu `#a7f3d0`); sương mù tách mở để lộ bóng áo đỏ đứng cuối đường mòn.
- **Chế độ Nút Gạch / Sơ Đồ**: Giấy vàng bùa/giấy cổ giải thích **cách nhận biết & hóa giải** (đánh số `1` nín thở, `2` gạo nếp, `3` bùa vàng dán trán, `4` kiếm gỗ đào) kèm đường nét đứt.
- **Giọng đọc & SFX**: Giọng trầm bí ẩn, nhấn mạnh nhịp rùng rợn; SFX chuông gọi hồn *keng... keng...*, tiếng nhảy *bịch... bịch...* của cương thi, tiếng gió rít rừng trúc, tiếng sấm xa, tiếng bùa cháy *xèo*.

---

## 5. Vụ Án Có Thật Ngoài Đời (`true-crime`)
- **Phạm vi**: Phá án hình sự nổi tiếng Việt Nam & quốc tế, hồ sơ kỳ án lịch sử, vụ mất tích bí ẩn (Cold Cases) kể bằng hoạt hình 2D trực quan theo lối kể tài liệu điều tra.
- **Bảng màu & Ánh sáng**: Xanh đen hồ sơ mật (`#0f172a`), xám bê tông/đêm mưa (`#334155`), vàng hồ sơ giấy kraft (`#d6c7a9`), đỏ dây phong tỏa & chỉ nối manh mối (`#dc2626`), ánh chớp xanh–đỏ đèn xe cảnh sát hắt mờ phía hậu cảnh. Rim Light xanh lạnh (`#38bdf8`) hoặc vàng đèn bàn thẩm vấn (`#fcd34d`).
- **Sương mù & Khí quyển**: Mưa đêm mờ ngoài cửa kính, sương mỏng công trường/rừng vắng, ánh đèn bàn phòng thẩm vấn chiếu chéo (God-Ray hình nón).
- **Đạo cụ & Trang phục**: Thường phục đời thường, áo khoác cảnh sát/thám tử, sổ tay, dây phong tỏa vàng-đen, điện thoại/camera an ninh, đồng hồ mốc thời gian (`23:14`), ảnh vật chứng phóng cận (Cutaway Insert).
- **VFX đặc trưng**:
  - **Bảng manh mối nối chỉ đỏ (`createEvidenceBoardArc`)**: Các thẻ nhân vật/địa điểm/vật chứng kết nối bằng dây nét đứt đỏ động + đánh số mốc thời gian `1 → 2 → 3 → 4`.
  - **Sơ đồ hiện trường 2D từ trên xuống (Top-Down Blueprint)**: Vẽ quỹ đạo di chuyển của nghi phạm bằng đường nét đứt chạy theo thời gian, phóng cận đúng điểm bất thường!
  - **Chuyển cảnh mờ đen phim tài liệu (Dip-to-Black)** kèm mốc thời gian/ngày tháng góc màn hình.
- **Quy tắc An Toàn YouTube (BẮT BUỘC cho True Crime)**:
  - **KHÔNG vẽ cảnh máu me, thi thể chi tiết hay bạo lực ghê rợn (gore)** để tránh tắt kiếm tiền / giới hạn độ tuổi.
  - Luôn diễn tả khoảnh khắc gây án bằng **ngôn ngữ điện ảnh ẩn dụ**: bóng đen trên tường, chuyển động cắt nhanh sang vật chứng rơi xuống sàn (chiếc đồng hồ vỡ, chìa khóa), chớp tối mờ đen (Dip-to-Black) kèm âm thanh tinh tế, tập trung vào **diễn biến điều tra, tâm lý và phá án**.
- **Giọng đọc & SFX**: Giọng trầm điềm tĩnh, khách quan, rõ ràng kiểu phim tài liệu (`speed ~1.02–1.06`); SFX tiếng gõ máy chữ/lật hồ sơ, tiếng tích tắc đồng hồ, tiếng còi cảnh sát xa, tiếng mưa đêm, sub-bass trầm lúc hé lộ manh mối phá án.

---

## 6. Lịch Sử, Tiểu Sử Danh Nhân & Thảm Họa (`history-biography`)
- **Phạm vi**: Tiểu sử nhân vật lịch sử Việt Nam & thế giới, các trận chiến lớn, sự kiện thảm họa (*Titanic, Chernobyl, Pompeii...*), bí ẩn khoa học.
- **Bảng màu & Ánh sáng**: Giấy da cổ điển `#ebd9a7`, xanh hải quân `#1e3a5f`, đỏ chiến dịch `#991b1b`, khói nâu công nghiệp.
- **VFX & Sơ Đồ đặc trưng**: Bản đồ chiến dịch với mũi tên nét đứt đỏ/xanh đẩy tuyến quân, cột mốc năm (`1912`, `1986`) hiện lớn, màn khói/sương dày bao trùm hiện trường, chia đôi màn hình so sánh 2 phe đối lập.
