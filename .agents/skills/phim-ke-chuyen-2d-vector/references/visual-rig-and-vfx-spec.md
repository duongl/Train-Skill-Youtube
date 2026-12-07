# Đặc Tả Nhân Vật 2D Vector, Biểu Cảm Toàn Khuôn Mặt, VFX & Camera

## 1. Quy Chuẩn Mỹ Thuật 2D Mềm Mại Pha Khối 2.5D Nhẹ & Tối Giản Chữ (Visual-First)

- **NGUYÊN TẮC HẠN CHẾ CHỮ TỐI ĐA (Show, Don't Tell)**:
  - **KHÔNG chèn phụ đề cứng (No Burned-In Subtitles)**.
  - **KHÔNG gắn nhãn tên nhân vật** bằng chữ hay mũi tên trỏ tên, **KHÔNG chèn màn hình banner ghi tên nhân vật** — giọng kể đọc tên là khán giả đã hiểu, hãy dồn công sức **trau chuốt tạo hình nhân vật & bối cảnh** thật rõ nhận diện.
  - **KHÔNG ghi dòng chữ giải thích** trên sơ đồ nút gạch hay bản đồ (chỉ dùng đường nét đứt `stroke-dasharray` + số ngắn `1, 2, 3` bật sáng khớp lời kể, hoặc vẽ **biểu tượng/hình minh họa thật** thay cho ô chữ — ví dụ: vẽ cổng đá địa ngục có 12 khắc mặt trời thay vì hộp ghi chữ `"12 giờ địa ngục"`).
  - **Ngoại lệ duy nhất (Diegetic Text)**: Chỉ viết chữ khi nó là một phần vật lý tự nhiên của đạo cụ/bối cảnh (ví dụ: `2 + 2 = ?` trên bảng lớp học, biển số nhà, tên ga tàu, đồng hồ `23:14`, trang hồ sơ/tờ báo).
- **2D Vector mềm pha khối 2.5D nhẹ**: Không dùng khối hình học thô cứng hay viền đen gắt kiểu 3D sơ khai. Dùng **gradient chuyển sáng-tối mềm** trên da, áo, thuyền, kim tự tháp để tạo độ nổi 2.5D tinh tế nhưng vẫn giữ nét vẽ 2D phẳng thanh thoát.
- **Font chữ thanh thoát**: Dùng font bo mềm / biên tập hiện đại (`'Trebuchet MS'`, `'Segoe UI Variable'`, `'Nunito'`, `'Quicksand'`), giãn chữ vừa phải, tránh chữ khối quá cứng.
- **Bảng màu theo đúng tâm trạng bối cảnh**:
  - *Cảnh ban ngày / bình minh / cổ tích / sơ đồ giấy da*: **Tươi sáng, trong trẻo**, hạn chế hoặc bỏ hoàn toàn viền tối vignette (`opacity <= 0.12`).
  - *Cảnh địa ngục / rừng sâu / đêm ma quái / cao trào kịch tính*: Mới chuyển sang bảng màu u ám, sương dày và vignette đậm (`0.45–0.58`) để tạo tương phản mạnh.
- **Nguồn sáng phát quang thật sự (Radiant Glow)**: Mọi vật thể tự phát sáng (đĩa mặt trời trên đầu thần Ra, mặt trời bình minh, ngọn lửa, mũi giáo thần, lá bùa) bắt buộc có **Glow đa tầng** (lõi sáng + vầng sáng lan tỏa mềm `radialGradient` + tia hào quang + ánh sáng phản xạ hắt lên vai/đầu nhân vật xung quanh).
- **Môi trường địa điểm thật giàu chi tiết (KHÔNG để nền trống trải/chói lóa)**:
  - Tuyệt đối không đặt nhân vật đứng trơ trọi trên 1 tấm nền màu phẳng hay giấy da trống trải. Mỗi cảnh phải dựng **địa điểm liên quan có thật** đủ 3 lớp chiều sâu: hậu cảnh (kiến trúc, núi/đền/thành phố, bầu trời có **mây trôi `createDriftingClouds`**), trung cảnh (cột đền, cây cối, đồ nội thất, **mặt nước sóng & phản quang động `createAnimatedWater`**), tiền cảnh (lá cây, cột đá mờ, lan can, tia sáng God-Rays có blur mềm `stdDeviation >= 14`).
  - **Chung khung cảnh khi có nhiều nhân vật (Co-Presence Staging)**: Khi kịch bản nhắc tới các nhân vật khác (người dân, đồng đội trên thuyền, gia đình, kẻ địch, nhân chứng, cảnh sát...), **bắt buộc cho họ xuất hiện chung trong cùng bối cảnh** với kích thước theo phối cảnh xa–gần và ánh mắt/cử chỉ tương tác tự nhiên.

## 2. Cấu Trúc Nhân Vật 2D Phân Khớp Sống Động (2.5D Head Turn + 2-Segment Limbs)

Tuyệt đối không để nhân vật đứng đơ như tượng! Mọi nhân vật phải có:
1. **Đầu xoay 2.5D (`headYaw`, `headPitch`, `headTilt`)**:
   - Xoay mặt sang trái/phải (`headYaw: -1..+1`): dịch toàn bộ nhóm `#face-features` ngang `±16px`, dịch ngược nhẹ tai/mũ/tóc sau tạo ảo giác xoay đầu 3 chiều tự nhiên.
   - Ngước lên/cúi xuống (`headPitch: -1..+1`): dịch `#face-features` dọc `±12px`.
   - Nghiêng/gật đầu theo nhịp thoại (`headTilt: ±8°`) và nhún thân theo nhịp thở (`sin(t * 2.4)`).
2. **Tay 2 khớp (`UpperArm → Elbow → Forearm → Hand`) & Thế chân linh hoạt**:
   - Cánh tay trên & cẳng tay xoay độc lập để vung giáo, giơ tay giải thích, chống hông, nắm chặt vũ khí, lấy đà và đâm tới; thân người nghiêng theo lực đánh, 2 chân tách rộng thành thế tấn khi chiến đấu.
3. **Mí mắt nhắm mở mượt & Nút đường cong khớp 100%**:
   - Mí trên & mí dưới chuyển động mượt (`height` tăng/giảm có easing) cho chớp mắt, nheo mắt tức giận, khép hờ kiêu ngạo, mở trừng kinh ngạc.
   - Mọi số thứ tự trên đường cong (`createDashedRouteArc`) **bắt buộc dùng `path.getPointAtLength()`** để nằm chính giữa đường cong 100%, không gõ tay tọa độ gây lệch.

```text
CharacterRoot (position x, y, scale, rimLightFilter)
├── BackLayer (áo choàng, bao tên, vũ khí sau lưng)
├── LegsGroup (LeftLeg [hip -> knee -> foot], RightLeg [hip -> knee -> foot])
├── TorsoGroup (thân thang/chữ nhật bo vai, giáp, thắt lưng, váy, hình xăm)
├── BackArm (shoulder -> elbow -> handSlot [open | fist | grip | point])
├── HeadGroup (pivot ở cổ — hỗ trợ gật, lắc, nghiêng)
│   ├── Ears (2 bán nguyệt trái/phải)
│   ├── HeadBase (hình chữ nhật bo tròn lớn `rx=52`, không viền đen gắt quanh da)
│   ├── Scars & Tattoos (sẹo chéo mắt, đường xăm đỏ uốn theo đầu)
│   ├── Beard / Hair (lớp tóc hoặc râu riêng để đổi theo độ tuổi)
│   ├── FaceRig
│   │   ├── LeftEyeGroup (Sclera + clipped Pupil[dx, dy] + UpperEyelid[0..1] + BlinkArc)
│   │   ├── RightEyeGroup (tương tự)
│   │   ├── EyebrowsGroup (LeftBrow[angle, y], RightBrow[angle, y])
│   │   ├── Nose (1 nét cong nhỏ `)` màu xám nâu)
│   │   ├── MouthGroup (6 dáng miệng lip-sync + dáng biểu cảm đặc biệt)
│   │   └── FaceFX (gân giận ziczac đỏ thái dương, giọt mồ hôi, vết bẩn/máu)
└── FrontArm (shoulder -> elbow -> handSlot + WeaponSlot)
```

---

## 2. Ma Trận Biểu Cảm Toàn Khuôn Mặt (5 Trạng Thái Chuẩn)

| Mã `expr` | Lông mày | Mắt & Mí trên (`lid`) | Đồng tử (`gaze`) | Khuôn miệng | Face FX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `anger` | Chúc vào giữa mạnh (`+18° / -18°`, hạ thấp) | `lid = 0.25` (nheo sắc) hoặc mở trừng `0.0` | Thu nhỏ `0.85x`, nhìn thẳng | **Răng cắn lưới ô vuông** hoặc mở gầm thét lộ lưỡi | Hiện gân giận đỏ ziczac thái dương |
| `shock` / `pain` | Xếch cao ngược (`-18° / +18°`) | Sốc: `lid = 0.0`, đồng tử co `0.6x`<br>Đau: đổi mắt thành cặp dấu **`> <`** | Co nhỏ, hơi rung | Hình bầu dục dọc chữ **`O`** nền đỏ đậm + lưỡi hồng | Tắt hào quang/lửa, rung đầu `±3px` |
| `smirk` | Trái hạ `0°`, phải nhướng `-12°` | **`lid = 0.45`** (khép hờ kiêu ngạo) | **Liếc lệch ngang `dx = ±5px`** | Đường cong nhếch lệch 1 bên | Chớp mắt chậm giữ nét cười |
| `calm` / `joy` | Cong mềm tự nhiên (`-4° / +4°`) | `lid = 0.10`–`0.25` thư giãn | Bình thường `1.0x`, hướng về người đối thoại | Đường cười cong đối xứng hoặc nét thẳng nhẹ | Ấm áp, tàn nhang/má hồng nhẹ |
| `sad` | Xếch ngược nhẹ (`-14° / +14°`) | **`lid = 0.58`** (mí sụp nặng mệt mỏi) | Cụm mắt nhìn xuống (`dy = +4px`) hoặc ngước trời (`dy = -4px`) | Đường cong úp ngược (`◠`) | Bóng mờ quanh hốc mắt |

---

## 3. Chuyển Động Vi Mô (Blinking, Eye-Glancing, Viseme Lip-Sync)

1. **Chớp mắt tự nhiên (`autoBlink`)**:
   - Chu kỳ ngẫu nhiên có kiểm soát mỗi `2.6s–4.4s` (dùng hàm hash tất định theo thời gian để render frame-accurate).
   - Mỗi lần chớp kéo dài `0.10s` (3 frame @ 30fps): ẩn tròng mắt, vẽ 2 cung tròn úp xuống (`︶ ︶`).
2. **Liếc mắt (`eyeGaze`)**:
   - Nội suy mượt `(dx, dy)` trong `0.15s` khi nhân vật chuyển điểm nhìn (sang đối thủ, xuống vũ khí, lên bầu trời).
   - Đồng tử được giới hạn bên trong `<clipPath>` tròng trắng để không bao giờ tràn ra ngoài.
3. **Khớp chữ khuôn miệng (`Viseme Lip-Sync` từ `voice_only.wav`)**:
   - Đọc trực tiếp mảng `lipSyncRms30fps[frame]` (từ file giọng sạch không lẫn SFX):
     - `rms < 0.08`: `M0` (Khép miệng theo biểu cảm hiện tại)
     - `0.08 <= rms < 0.22`: `M1` (Hé nhẹ dẹt — âm `m/b/p/i`)
     - `0.22 <= rms < 0.45`: `M2` (Mở vừa bầu dục ngang — âm `e/ê/u`)
     - `0.45 <= rms < 0.72`: `M3` (Mở tròn vừa — âm `o/ô/ơ`)
     - `rms >= 0.72`: `M4` (Mở rộng lộ lưỡi — âm `a/ă/â` hoặc gầm thét)
   - Khi đang ở trạng thái chiến đấu cắn răng (`anger_grit`) và không thoại → khóa về dáng **răng cắn lưới ô vuông**.

---

## 4. Hệ Thống "Nút Gạch" & Chế Độ Sơ Đồ Giấy Da (Thuần Hình Ảnh — Không Chữ Thừa)

1. **Chế độ Sơ Đồ Giấy Da (`Parchment Blueprint Mode`)**:
   - Nền màu giấy cổ sáng trong `#fbf2da`, khung viền trong `#dcc796` (dày `18px`), không phủ tối vignette.
   - Dòng thời gian chia ngăn bằng vạch dọc nâu thanh; camera pan ngang đều từ trái sang phải, kể chuyện bằng **hình vẽ từng giai đoạn** (không viết đoạn văn mô tả).
2. **Nút Gạch Nét Đứt (`Dashed Guide & Numbered Nodes`)**:
   - Vẽ đường nối nét đứt (`stroke-dasharray="10 8"`) chạy animation bằng `stroke-dashoffset` ôm khít chi tiết đang được giọng đọc nhắc tới, kèm **vòng tròn số nhỏ `1`, `2`, `3`** bật sáng khớp nhịp thoại — **không kèm câu chữ giải thích dài dòng**.
3. **Bản Đồ Lộ Trình Bằng Biểu Tượng (`Iconic Map Route`)**:
   - Mọi điểm mốc trên đường cong nét đứt (`createDashedRouteArc`, bắt dính bằng `getPointAtLength()`) được minh họa bằng **hình ảnh biểu tượng chi tiết** (kim tự tháp + mặt trời lặn → cổng đá địa ngục + bóng rắn → mặt trời mọc) thay vì ô chữ khô cứng.

---

## 5. Ánh Sáng, Blur, Motion Blur, VFX & Chuyển Cảnh Phim Ảnh

1. **Phân lớp 3 chiều sâu & Xóa phông (`DOF Blur`)**:
   - `#layer-bg`: Hậu cảnh (núi, cột đền, nhà gỗ, rừng thông). Ở cảnh toàn giữ nét (`blur(0px)`); khi cắt trung/cận nhân vật tự động chuyển mượt sang `blur(5px–9px)`!
   - `#layer-mid`: Nhân vật + vũ khí + đạo cụ tương tác (nét 100%, áp dụng **Rim Light** theo màu bối cảnh: cam lửa `#ff922b` hoặc xanh băng `#bae6fd`).
   - `#layer-fg`: Hạt tàn lửa bay lên, mưa rơi xiên (vệt dài có motion blur), tuyết rơi, khói xám, lá bay (`blur(2px–3px)` để tăng cảm giác 2.5D).
2. **Hiệu ứng Chiến Đấu & Action Focus**:
   - **Impact Flash**: 3 vòng tròn đồng tâm bán trong suốt (`white -> #ffd43b -> #ff6b00`) nổ bùng tại điểm chạm vũ khí trong `0.18s`.
   - **Weapon Smear / Motion Blur**: Thêm hình quạt bán trong suốt theo quỹ đạo vung kiếm trong `2–3 frame` nhanh nhất.
   - **Camera Shake**: Công thức tắt dần `amp * Math.exp(-12 * dt) * Math.sin(62 * dt)` trong `0.25–0.35s` ngay khi kiếm đâm trúng hoặc nổ.
3. **Chuyển Cảnh Mờ Đen Phim Ảnh (`Cinematic Transitions`)**:
   - **Dip-to-Black (Chuyển chương)**: Màn rèm `#0b0c10` phủ từ `opacity 0 → 1` (`0.40s`) → giữ đen `0.25s` → mở `1 → 0` (`0.40s`), đi kèm tiếng sub-bass trầm.
   - **Dark Match-Cut**: Nền tối về `#3b372c` / `#0b0c10`, giữ lại đúng 1 nét biểu tượng (ví dụ vết sẹo đỏ) nổi bật `0.35s` trước khi chuyển sang khung hình mới ở cùng vị trí.
   - **Ghost Cross-Dissolve (Chuyển tuổi/thời gian)**: Camera zoom mượt vào nhân vật trong khi rig trẻ giảm `opacity 1 → 0` và rig già tăng `opacity 0 → 1` cùng tọa độ chân.
   - **Split-Screen Insert**: Chia đôi khung hình bằng vạch tối mảnh khi cần diễn tả 2 sự việc xảy ra đồng thời (bàn tay buông vũ khí bên trái | lá cờ chiến trận bên phải).
