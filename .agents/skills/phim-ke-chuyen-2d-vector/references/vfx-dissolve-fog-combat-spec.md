# Đặc Tả Chuyên Sâu VFX: Tan Biến, Sương Mù Đa Lớp, Cảnh Hành Động & Chiêu Thức

Tài liệu này được trích xuất trực tiếp từ từng khung hình của phong cách phim kể chuyện 2D Vector điện ảnh (HCN Studio) để tái tạo nhất quán 100% bằng code SVG/Canvas + `resources/vfx-library.js`.

---

## PHẦN 1: 5 KỸ THUẬT HIỆU ỨNG TAN BIẾN (DISSOLVE & DISINTEGRATION)

### 1.1. Tan Biến Thành Hạt Bụi Sáng (`Particle Disintegration` — kiểu Athena tan biến)
- **Khi nào dùng**: Nhân vật hi sinh, linh hồn siêu thoát, thực thể biến mất nhẹ nhàng nhưng bi tráng.
- **Cơ chế 2 lớp chạy đồng bộ trong `1.6s–2.4s`**:
  1. **Xói mòn thân thể (Alpha Erosion)**: Dùng `<mask>` gradient tuyến tính hoặc quét `clipPath` dịch chuyển từ mép thân vào tâm (`progress p: 0 → 1`), kèm giảm `opacity: 1 → 0` để cơ thể mòn dần thay vì biến mất đột ngột.
  2. **Sinh hạt bụi sáng bay theo gió**: Dọc theo đường biên đang xói mòn, sinh **40–80 hạt vuông/tròn li ti (`2–5px`)** màu trắng xanh (`#e0f2fe` / `#ffffff`), vận tốc trôi ngang + bay lên (`vx = +45..95 px/s`, `vy = -25..-65 px/s`, cộng nhiễu sóng `sin(t*3 + seed)`), mờ dần `opacity: 0.9 → 0` sau `1.2s`.
- **SFX tách riêng**: Tiếng chuông gió thủy tinh / tiếng bụi sáng ngân nhẹ (`shimmer chime`).

### 1.2. Phủ Tro & Rải Tro Bay Theo Gió (`Ash Cloud Burst` & `Wind-Blown Ash Stream`)
- **Phủ tro biến đổi ngoại hình (`Curse Ash Burst`, `1.2s`)**:
  - Bung **7–10 hình tròn mờ chồng lớp** (`r = 45..110px`, màu tro sáng `#e2ddd0`, `filter: blur(14px)`) từ giữa người nhân vật (`scale 0.3 → 1.6`, `opacity 0 → 0.85 → 0`).
  - Đúng đỉnh che kín (`p = 0.45`), đổi palette màu da nhân vật sang trắng tro (`#dcd8ce`) rồi cho mây tro giãn tan dần để lộ diện mạo mới!
- **Rải tro tan vào nền sáng (`Wind Ash Stream`, `2.5–4.0s`)**:
  - Từ miệng bình/bàn tay, phun liên tục dải **60–120 hạt tro nhỏ (`1.5–4px`)** bay theo đường cong gió `y(t) = y0 - 15*t + sin(t*2.5 + phase)*22`, kích thước nhỏ dần và hòa tan (`opacity → 0`) vào ánh nắng hoàng hôn / sương núi.

### 1.3. Tan Biến Linh Hồn & Vòng Sóng Năng Lượng (`Spectral Ghost Phase-Out`)
- **Tạo hình linh hồn**: Phủ màu xanh băng/trắng trong (`#7dd3fc`, `opacity: 0.55–0.70`) + vòng tròn hào quang mềm `radial-gradient` bán kính `1.35×` chiều cao nhân vật.
- **Nhịp tan biến (`0.9s`)**: Giảm `opacity` nhân vật từ `0.65 → 0` kết hợp **hạt sáng nhỏ rơi xuống mặt đất** hoặc bật 1 **vòng nhẫn ánh sáng nở bung** (nếu tan biến có lực đẩy).
- **Cõi ký ức / bóng mờ đơn sắc**: Đổi toàn khung hình sang bộ lọc `saturate(0.15) brightness(0.75)` và cho các bóng người bán trong suốt (`opacity: 0.35–0.50`) lần lượt `fade-in` và `fade-out` quanh chủ thể.

### 1.4. Lửa Tắt Hóa Khói (`Flame-to-Smoke Extinguish` — kiểu Ares chết)
- Các cụm ngọn lửa 2 lớp (cam ngoài `#f97316`, vàng trong `#fef08a`) thu ngắn dần (`scaleY: 1 → 0`) **lần lượt từng cụm lệch nhau `0.15s`** (tạo cảm giác tắt dần có nhịp, không tắt đồng loạt giả tạo).
- Tại đúng thời điểm mỗi cụm lửa chạm `scaleY < 0.3`, phát sinh **3 hình tròn khói xám mềm (`#64748b`, `blur(8px)`)** nở to (`r: 14 → 42px`), bốc thẳng lên trên (`vy = -55 px/s`) và tan dần (`opacity: 0.65 → 0`).

### 1.5. Hắc Ám Lan Tỏa Từ Mắt (`Dark Corruption Spread`)
- Cắt cực cận con mắt (`scale 3.5x`), vẽ **các nhánh gân/tia đen sắc nhọn** mọc từ khóe mắt kéo dài dần (`stroke-dashoffset`) vào tròng mắt trong `0.8s`, sau đó phủ rèm tối toàn khung hình để chuyển vào không gian tâm trí tối.

---

## PHẦN 2: HỆ THỐNG MỜ SƯƠNG & CÁC LỚP SƯƠNG MÙ ĐA TẦNG (MULTI-LAYER ATMOSPHERIC FOG)

Không bao giờ dùng 1 hình chữ nhật mờ đơn điệu! Phải dựng **đủ 3–4 tầng sương mù tách lớp chiều sâu (Parallax Depth Fog)** trong SVG/Canvas:

| Tầng sương | Vị trí trong cây layer | Cấu tạo hình học & Màu sắc | Độ mờ (`blur`) & `opacity` | Chuyển động (`t`) |
| :--- | :--- | :--- | :--- | :--- |
| **Tầng 1: Sương chân trời (Horizon Mist)** | Giữa bầu trời & dãy núi xa | `linear-gradient` dọc từ trong suốt → màu sương trời (`#cbd5e1` tuyết / `#9ca3af` mù / `#fde68a` bình minh) | Không cần blur nặng, `opacity: 0.40–0.60` | Đứng yên hoặc phập phồng nhẹ `±0.05` |
| **Tầng 2: Mây sương trung cảnh (Drifting Mid-Fog)** | **Nằm GIỮA hậu cảnh và nhân vật** | Chuỗi **8–14 hình tròn/ellipse lớn chồng lớp** (`rx = 160..340, ry = 80..170`) màu `#e2e8f0` (sương lạnh) hoặc `#78716c` (khói chiến trường) | `feGaussianBlur stdDeviation="20–32"`, `opacity: 0.28–0.52` | Trượt ngang chậm liên tục (`vx = 18..35 px/s`, lặp vòng `modulo 2400`) |
| **Tầng 3: Màn khói/sương tách mở (Reveal Fog Curtain)** | Ngay trước nhân vật (lúc cảnh *"khói tan dần"*) | 2 cụm mây khói lớn phủ kín giữa màn hình | `stdDeviation="22"`, `opacity: 0.78 → 0.0` | Khi mở cảnh: cụm trái trượt sang trái (`-220px`), cụm phải trượt sang phải (`+220px`), nở nhẹ `scale 1 → 1.3` rồi tan hẳn trong `1.5–2.2s` |
| **Tầng 4: Tia sáng sương chéo & Mờ tiền cảnh (God-Rays + FG Haze)** | Lớp trên cùng trước cả nhân vật | 2–3 dải hình bình hành xiên góc `-22°` (`linear-gradient` trắng vàng `opacity 0.14 → 0`) + 2 đám sương cực lớn sát đáy màn hình | `stdDeviation="36"`, `opacity: 0.15–0.28` | Tia sáng nhấp nháy cực nhẹ (`±0.03`); sương đáy trôi nhanh hơn tầng 2 (`vx = 55–80 px/s`) tạo hiệu ứng Parallax 3D |

---

## PHẦN 3: HIỆU ỨNG CẢNH HÀNH ĐỘNG & 8 BỘ CHIÊU THỨC (COMBAT & SKILL VFX)

Mọi cảnh đánh nhau/chiêu thức phải tuân thủ nhịp **3 pha: Tụ lực (Anticipation `0.25s`) → Đòn đánh + Bùng VFX + Chấn động (Impact `0.20–0.35s`) → Dư chấn/Khói/Mảnh vỡ (Follow-through `0.6–1.2s`)**:

### 3.1. Vết Nứt Bầu Trời & Triệu Hồi Vũ Khí (`Sky Rift & Drop Trail`)
- Đường gấp khúc ngang bầu trời gồm **3 nét vẽ chồng cùng tọa độ**:
  - Lớp ngoài: `#ea580c`, `stroke-width: 46`, `blur(14px)`, `opacity: 0.8`.
  - Lớp giữa: `#fb923c`, `stroke-width: 20`.
  - Lõi sáng: `#fef9c3`, `stroke-width: 7`.
- Vũ khí rơi xuống kéo theo vệt đuôi tam giác nhọn sáng rực (`motion trail`) và tạo vòng bụi ngang dưới mặt đất lúc chạm tay.

### 3.2. Quấn Xích Nung Đỏ (`Chain Wrap & Searing Heat`)
- Các vòng xích quấn quanh tay chuyển màu mượt từ xám đen `#1f2937` → đỏ cam `#f97316` → vàng trắng `#fef08a` kèm `drop-shadow(0 0 10px #ff7b00)`.
- Đồng thời phát ra **6–10 chấm khói trắng nhỏ (`r: 4 → 12px`)** bốc thẳng lên trên cổ tay trong khi nhân vật chuyển biểu cảm đau (`> <` + cắn răng).

### 3.3. Bùng Cháy Hào Quang Nộ Khí (`Rage Ignition`)
- Tia lửa/năng lượng dạng vệt ziczac vàng-trắng chạy dọc từ vũ khí ngược lên 2 cánh tay trong `0.4s`.
- Toàn bộ nhân vật kích hoạt **Rim Glow dày** (`drop-shadow` cam rực `#ff6b00` độ mờ `12px`), kết hợp **Screen Edge Flash đỏ (`rgba(220,38,38,0.4)`)** chớp nhanh theo nhịp chém.

### 3.4. Chiêu Xoay Vũ Khí 360° Quét Diện Rộng (`360° Fire/Ice Whirlwind`)
- Vẽ **2–3 vòng ellipse nằm ngang dẹt (`rx = 260..340, ry = 22..38`)** xoay góc lệch `±8°` quanh trục tâm nhân vật.
- Nét vẽ 2 lớp (cam mờ `stroke-width: 16` + lõi vàng trắng `stroke-width: 5`) chạy `stroke-dashoffset` cực nhanh tạo cảm giác lưỡi đao quay tít.
- Kẻ địch 2 bên bị hất văng theo quỹ đạo parabol xoay `±180°` + tia lửa văng ngang.

### 3.5. Va Chạm Kiếm & Đâm Xuyên (`Clash Flash` + `Thrust Smear` + `Shake`)
- **Va chạm (Clash)**: Tại giao điểm 2 lưỡi kiếm, nổ **3 vòng tròn đồng tâm** (`#ffffff` lõi → `#fde047` giữa → `#f97316` ngoài mờ) nở nhanh `r: 20 → 160px` trong `0.18s` rồi tắt hẳn + `Camera Shake` biên độ `10–14px`.
- **Vung / Đâm tốc độ cao (Smear Motion Blur)**: Trong 2–3 frame nhanh nhất (`0.08s`), vẽ **vệt quạt mờ hình lưỡi liềm** nối từ góc cũ tới góc mới của vũ khí (`opacity: 0.45`, `blur(3px)`).

### 3.6. Sóng Xung Kích Năng Lượng Toàn Màn Hình (`Full-Screen Shockwave Ring`)
- **Pha tụ lực (`0.5s`)**: Quả cầu sáng trắng/xanh nở dần ở ngực hoặc tâm vũ khí (`r: 15 → 120px`, 2 lớp halo mờ).
- **Pha nổ (`0.45s`)**: Sinh **vòng nhẫn năng lượng (`fill: none`, `stroke: #ffffff` / `#e0f2fe`)** mở rộng cực nhanh từ `r = 120px → 1300px` trong khi `stroke-width` mảnh dần `22px → 2px` và `opacity: 1 → 0`.
- **Dư chấn**: Nếu ở toàn cảnh, thổi dạt lớp mây khói đen sang 2 bên và bật các cột ánh sáng thẳng đứng (`vertical light pillars`) phía xa.

### 3.7. Cột Bóng Đen / Quái Vật Khói (`Undulating Shadow Column`)
- Xếp **18–26 hình ellipse đen đậm (`#111318`, viền xám siêu mảnh `#27272a`)** chồng dọc từ gốc lên đỉnh, mỗi đĩa dịch ngang theo sóng sin `dx = Math.sin(t * 7 + idx * 0.45) * 18` tạo chuyển động cột khói ma quái sống động.

### 3.8. Đòn Đập Nổ Tung & Mảnh Vỡ Bay (`Smash Debris Explosion` — kiểu Thor đập búa)
- Điểm va chạm bung **cụm mây bụi xám 6–8 hình tròn lớn** (`scale 0.2 → 1.45` trong `0.28s`, sau đó tan chậm trong `1.2s`).
- Tung **16–24 mảnh vỡ hình chữ nhật/đa giác** (gỗ nâu, đá xám) theo vật lý trọng lực tất định:
  - `x(dt) = x0 + vx * dt`
  - `y(dt) = y0 + vy * dt + 0.5 * 980 * dt * dt`
  - `rot(dt) = rot0 + vrot * dt`
- Khi cần thể hiện khoảng cách di chuyển siêu xa sau cú đánh → cắt ngay sang **Bản đồ giấy da có đường vòng cung nét đứt đỏ** (`stroke-dasharray="12 8"`) vẽ nối từ điểm xuất phát tới điểm rơi kèm 3–4 ngọn lửa bùng lên tại đích!

---

## PHẦN 4: QUY TẮC ÁP DỤNG KHI DỰNG PHIM
1. Mọi hiệu ứng trong `vfx-library.js` đều viết **thuần hàm theo thời gian `t` (deterministic)**, tuyệt đối không dùng `Math.random()` trực tiếp trong vòng lặp vẽ (luôn dùng seeded hash) để khi chụp từng khung hình 30fps không bao giờ bị giật/nhấp nháy ngẫu nhiên.
2. Mỗi cú bùng VFX lớn (`Sky Rift`, `Clash Flash`, `Shockwave`, `Smash Explosion`, `Disintegration`) **phải có mốc SFX tương ứng ghi vào `sfx_track.wav`** (tuyệt đối tách rời khỏi `voice_only.wav`).
