# Làm phim theo từng kênh

Mọi đường dẫn bên dưới tính từ gốc repo. Với Rô tóc bạc dùng channel-assets/ro-toc-bac. Mở index.html để xem dàn nhân vật, lọc vai, xem bốn biểu cảm, nghe giọng và so sánh các tập. File HTML cần các tài nguyên tương đối bên cạnh. Giữ nguyên cấu trúc thư mục.

Mã ro-toc-bac chỉ dùng nội bộ. Giữ trang phục và mũ không chữ. Không đọc tên kênh hoặc đưa lên phim.

## Hồ sơ lâu dài

- kenh.json chứa ID, tên kênh, narrator, cast, guide và các biển hiệu signs. Lưu hướng dẫn ngôi kể, nhịp điệu và cấu trúc câu chuyện ở ke-chuyen.md.
- Mỗi thư mục thuong-xuyen/<id> hoặc quan-chung/<id> có nhan-vat.json, cach-noi.md, ảnh PNG nền trong và dải biểu cảm. Trường voice trỏ đến ID duy nhất trong kho voice/ dùng chung. Mẫu giọng OmniVoice, persona và tham số nằm trong voice/<voice_id>. Không sao chép trọng số hay dùng giọng theo vẻ ngoài.
- Để thêm người, tạo thư mục mang ID chữ thường không dấu, viết hai hồ sơ theo mẫu nhân vật gần nhất, thêm đường dẫn tương đối vào cast. Chọn giọng đã có hoặc tạo hồ sơ giọng riêng. Ngoại hình dùng style hero, bob, elder, bun, cap, long, driver, twins và các màu coat, hair, skin, pants. Kiểu tóc mới nằm trong hairdo của assets/cast.js. Không dùng ID trùng tên hành động.
- Tạo kênh khác bằng một thư mục mới trong channel-assets với kenh.json, ke-chuyen.md và hồ sơ riêng. Chọn giọng người kể trong narrator, xác định từng người bằng ID nội bộ trong kênh. ID giọng trong voice/ cần duy nhất trong cả workspace.
- Lưu kịch bản có tên riêng trong storyboard/<ten-tap>.json. Bảng hình, lời và thời gian đã duyệt là tài sản dài hạn của kênh. Tài nguyên dựng dở, timeline xử lý và bản ghép thử vẫn thuộc _work_tmp. Chỉ MP4 đã đạt QC được chuyển vào output.

## Gắn vai vào câu

Khai báo channel ở đầu JSON. Mỗi dòng dùng các trường của references/directing.md. actor là người xuất hiện. speaker là người đọc, mặc định dùng narrator trong kenh.json. action có thể là ID bạn diễn. crowd là danh sách ID quần chúng khác những người ở tiền cảnh. afterActor chỉ đổi nhân vật đang thấy khi chạm cue. Muốn đổi người nói hãy tách câu. Ví dụ khi Rô kể lại hành động của Na, đặt actor là na và speaker là ro. Na chỉ cử động miệng khi có lời của mình. Nhịp miệng dựa vào biên độ tiếng nói trong cửa sổ 20 ms.

## Chạy từ PowerShell

```powershell
$skill = ".agents/skills/roblox-studio-shorts"
$spec = "channel-assets/ro-toc-bac/storyboard/phut-thu-sau-muoi-mot.json"
$job = "_work_tmp/ro-production"
New-Item -ItemType Directory -Force $job | Out-Null
$env:TEMP = $env:TMP = (Resolve-Path $job).Path
python voice/speak.py --script $spec --out-dir $job
python "$skill/scripts/render.py" $spec $job --preview-only
python "$skill/scripts/render.py" $spec $job --library
```

Kiểm hình và âm, rồi dùng luồng render và QC trong SKILL.md. Khi chỉ yêu cầu viết kịch bản, không chạy khối lệnh sản xuất.

Các đoạn WAV khô trong loi-thoai được đặt theo ID nhân vật và mã của lời, tone, tốc độ, profile và prompt. Chỉ các câu mới hoặc thay đổi mới được tổng hợp. Không đổi pitch để giả lập giới tính. Đổi khoảng nghỉ chỉ ghép lại timeline. Khi đổi lời hoặc giọng, chạy lại bước speak.py trước khi làm storyboard.

Lệnh --library lưu ảnh nhân vật, các góc máy theo tập, storyboard.jpg và cập nhật index.html. Các ảnh không đổi được dùng lại theo dau-van-tay.json. Trang lưu nhiều tập trong storyboard/danh-sach.json. Nút nghe dùng câu khô trước khi cân âm và khớp thời lượng. Người không có thoại trong tập dùng ref_clean.wav làm mẫu. Video có hành động mới vẫn phải render chuyển động, ánh sáng và góc máy 3D.
