---
name: roblox-studio-shorts
description: Viết ý tưởng, kịch bản, dựng bảng phân cảnh hoặc xuất phim 3D dọc kiểu Roblox Studio cho YouTube Shorts. Dùng khi người dùng gọi Roblox, brolox studio, Rô tóc bạc, thư viện dàn vai đa giọng, Rô Tới Chơi, truyện luật lạ, phim khối vuông kể ngôi tôi, hoặc muốn dựng thử trong Studio. Hỗ trợ kịch bản riêng và dựng MP4 qua Three.js hoặc xuất dự án Roblox Studio dạng RBXLX.
---

# Roblox Studio Shorts

Đọc AGENTS.md, charactor/hayho_brand_and_bios.md, hai tài liệu cinematic-directing-mastery và vietnamese-heritage-bible trong papercraft/references, rồi đọc persona.md của giọng chọn trước khi soạn lời. Đọc [quy tắc kể và nguồn](references/writing.md). Tạo truyện mới, không sao lại nhân vật, âm thanh nền hay tình tiết của kênh mẫu.

## Phim không gắn thương hiệu

Tên thư mục chỉ dùng quản lý nội bộ. Dự án chưa có tên kênh. Mọi video trong skill này đều không có tên kênh, logo, watermark, giới thiệu kênh, @handle hay lời xin đăng ký, kể cả biển quảng cáo và đạo cụ. Trang phục, mũ, phụ kiện không có chữ hoặc số. Gọi tên người trong đối thoại khi tự nhiên. Chỉ giữ tên trên đồ thất lạc nếu tình tiết đòi hỏi. Tài liệu nhận diện ở bước đọc chung không phải nguồn tạo hình cho phim này.

## Dựng 100% không cần Roblox Studio (Mặc định) & Tùy chọn Studio

Skill dựng thẳng MP4 `1080×1920` 30fps hoàn chỉnh bằng **Three.js R15-Pro + Edge Headless GPU (`scripts/render.py`)** mà **KHÔNG cần cài đặt, đăng nhập hay mở Roblox Studio**. Dàn model nhân vật trong `assets/cast.js` dùng khung R15-Pro bo cạnh 3D mượt, đầu khối liền không đường nối, khuỷu tay & đầu gối gập tự nhiên, tóc UGC điêu khắc theo lọn cong, kính 3D gọng kim loại, giày sneaker 3D, khuôn mặt 1024×768 nhận sáng PBR (`ACESFilmic`) với khẩu hình nhiều dạng.

Chỉ xuất thêm `--studio` (`.rbxlx`) khi người dùng chủ động yêu cầu mở dự án trong Roblox Studio; không coi tệp XML hợp lệ là kiểm chứng Play khi chưa quay thực tế từ Studio. Ghi rõ công cụ đã tạo từng MP4 (ví dụ: *Three.js R15-Pro GPU, không cần Roblox Studio*).

## Chọn thư viện trước khi viết

Khi làm kênh Rô hoặc Rô tóc bạc, dùng [thư viện Rô](../../../channel-assets/ro-toc-bac/index.html) và [quy trình đa giọng](references/channels.md). Đọc kenh.json, ke-chuyen.md, cach-noi.md và persona.md của từng vai tham gia. Giữ tên Rô, tóc bạc, áo khoác xanh đen, tai nghe xanh ngọc. Tạo tập mới từ mẫu trong thư mục storyboard của kênh và giữ trường channel. Dùng cùng kho cho nhân vật chính và quần chúng. Tách speaker khỏi actor, kiểm tra khẩu hình và lưu bảng cảnh bằng --library.

Với các kênh khác, dùng hồ sơ tương ứng. Với phim không có hồ sơ riêng dùng mẫu trung tính bên dưới, nhân vật chính tóc bạc, áo không chữ.

## Từ ý tưởng tới cảnh

1. Nếu chỉ cần ý tưởng, đưa tối đa mười tựa ngắn, mỗi tựa kèm luật, cái giá và cú đảo. Nếu đã có đề bài, đi thẳng vào bài. Khi chỉ yêu cầu viết, giao kịch bản hoặc bảng cảnh, không tự tổng hợp giọng hay render.
2. Chọn một chi tiết phải quay lại ở kết. Dùng động từ có thể diễn được. Tạo JSON bằng cách thay toàn bộ nội dung truyện trong [mẫu](assets/demonstration.json). Đặt bản mới trong thư mục dự án con của _work_tmp. Đổi title, seconds và lines. Mẫu 157 giây, khung dọc 1080×1920. Dự trù 4,4–4,9 tiếng mỗi giây, đo lại theo WAV. Mốc này điều chỉnh theo yêu cầu, không coi 157 là chuẩn của cả kênh.
3. Giữ bối cảnh và ngoại hình đồng nhất. Mỗi dòng có id duy nhất, text, tone, set, actor, action, face, prop, light. Đặt cue là cụm nguyên văn bắt đầu tại ranh giới từ cho nhịp thứ hai, để trống nếu chỉ có một cú máy. Không chia đều cảnh. Dùng [bảng trường và hướng dẫn Studio](references/directing.md).
4. Dùng giọng theo yêu cầu. Nếu kịch bản không có channel và bỏ trống giọng, dùng nam-minh-mac-dinh theo AGENTS. Giọng ro-toi-choi là tổng hợp OmniVoice. Xác nhận đúng engine, không ghi nhận giọng dự phòng là clone. Ghi rõ nguồn giọng tổng hợp khi giao.
5. Với sản xuất video, chạy ở gốc repo. Cần Python, NumPy, SciPy, SoundFile, Pillow, Playwright, Edge, FFmpeg và ffprobe. Dùng lại bản Three.js đã lưu trong workspace. Ví dụ tái tạo demo đã chỉ định giọng Rô Tới Chơi, đổi biến khi dựng truyện khác.

```powershell
$skill = ".agents/skills/roblox-studio-shorts"
$spec = "$skill/assets/demonstration.json"
$job = "_work_tmp/Chuyen-Xe"
New-Item -ItemType Directory -Force $job | Out-Null
$env:TEMP = $env:TMP = (Resolve-Path $job).Path
python voice/speak.py --voice ro-toi-choi --script $spec --out-dir $job
python "$skill/scripts/render.py" $spec $job --preview-only
```

Nghe hết paced.wav. Xem toàn bộ sheet-*.jpg, một ảnh cho mỗi góc máy. So hình với câu nói. Kiểm tra bàn tay chạm đạo cụ, hướng nhìn, tên riêng, phụ đề, mép tóc và chân, vật chắn, nhạc và tiếng động. Nếu thay lời thì tạo lại giọng, nếu đổi tư thế thì dựng lại hình. Đoạn nghỉ giữa câu thuộc về cảnh trước. Mốc trong câu là ước lượng từ năng lượng lời nói. Rà và chỉnh lại trước khi duyệt.

```powershell
python "$skill/scripts/render.py" $spec $job --jobs 3
```

Kiểm tra candidate.mp4 sau mã hóa, nghe đầu, thân, kết và đối chiếu frame. Dùng --mix-only để phối lại khi visual.mp4 và timeline vẫn khớp. Sau khi duyệt, thêm --name với tên phim chưa kèm hậu tố. Kiểm định tự chặn bản sai kích thước, 30 fps, BT.709, H.264, yuv420p, thời lượng, LUFS hoặc peak. Tệp duy nhất trong mỗi thư mục xuất là MP4. Dọn đúng thư mục tạm khi đạt, không xóa dữ liệu công việc khác. Chỉ đưa skill và hồ sơ giọng liên quan vào Git.

```powershell
python "$skill/scripts/render.py" $spec $job --mix-only --name Chuyen-Xe-Do-That-Lac
```

Xuất bản dự án cho Studio theo [hướng dẫn](references/directing.md) trước khi dọn tệp tạm. Chỉ công bố bản quay khi đã kiểm tra chính đoạn ghi từ Studio.
