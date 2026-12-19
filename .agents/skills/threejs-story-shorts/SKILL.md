---
name: threejs-story-shorts
description: Viết kịch bản, storyboard và dựng YouTube Shorts 3D bằng Three.js và WebGL2. Dùng khi người dùng nhắc Rô Tới Chơi, @rotoichoi, truyện luật lạ ngôi tôi, nhân vật khối biểu cảm, hook có vật chứng hoặc nhạc nền chuyển theo cảm xúc. Không cần Roblox Studio.
---

# Kể chuyện 3D dọc bằng Three.js

Dùng `scripts/story.py`. Skill dùng chung mã Three.js trong `../roblox-studio-shorts/` để giữ rig, camera, bối cảnh và thư viện vai hiện có. Không chạy Roblox Studio, Luau hay xuất RBXLX. Chỉ chuyển sang skill Studio nếu người dùng yêu cầu công cụ đó.

## Chọn mức bàn giao

- **Ý tưởng hoặc lời kể** — Đọc [ghi nhận hai Shorts và cách viết](references/ro-toi-choi.md) cùng persona của giọng chọn tại `voice/<id>/persona.md` trước khi viết. Giọng mặc định là `nam-minh-mac-dinh`. Đề xuất ba hook nếu đang tìm ý tưởng, chọn một hook cho kịch bản. Chỉ giao phần được yêu cầu.
- **Storyboard** — Đọc [mẫu Đèn sân ga](assets/den-san-ga.json) và [bảng trường chung](../roblox-studio-shorts/references/directing.md) phần hình ảnh. Viết lời hoàn chỉnh trước, rồi ghép vai, hành động, đạo cụ, nét mặt và mốc đổi nhạc cho từng câu. Chỉ chạy `--validate` nếu chưa cần dựng phim.
- **Sản xuất Shorts** — Đọc [AGENTS.md](../../../AGENTS.md), [chỉ đạo điện ảnh](../papercraft/references/cinematic-directing-mastery.md) và [mỹ thuật Việt](../papercraft/references/vietnamese-heritage-bible.md). Chạy quy trình cuối trang. Khung dọc 1080×1920, 30 fps. Chừa mép phải, 20% đáy và khoảng trống cho chữ. Nếu người dùng yêu cầu phim ngang, bộ xuất dọc này cần đổi bố cục, camera và QC trước.

## Đạo diễn

1. **Mở** bằng nơi quen thuộc và điều trái khoáy có thể nhìn thấy. Ví dụ “Ở tiệm này, thợ sửa hết vết xước trên đồng hồ thì vết xước lại hiện trên tay mình.” Đưa hành động thử luật vào ngay khi khán giả hiểu lợi ích. Không dùng lời chào, logo kênh hay kêu gọi đăng ký.
2. **Đẩy chuyện** từ một lần thử nhỏ tới cái giá mà chính người kể phải chịu. Cài một chi tiết tưởng vô hại. Để người kể thử sai rồi tự thấy bằng chứng đổi nghĩa chi tiết ấy. Giới hạn thông tin theo điều “tôi” biết. Để một hành động trả lời câu mở. Đừng ép số giây hay hai cú máy cho mỗi câu.
3. **Giữ nhận diện** bằng một dáng tóc hoặc mũ, màu áo và thói quen riêng. Đặt các vai cạnh nhau để thử tương phản. Dùng nhân vật nguyên bản, thoại mới, nhạc tự viết hoặc được phép. Không lấy mẫu nhận diện, bản ghi, giọng người dẫn hay giai điệu của kênh tham chiếu. GLB tự làm hoặc có quyền sử dụng cần tích hợp loader và rig riêng.
4. **Vật chứng dẫn máy**. Mở đủ rộng để thấy ai làm gì, cắt cận khi vật đổi trạng thái, rồi nhìn phản ứng. Thử `tiltUp`, `tiltDown`, `dutch` hoặc `arc` khi có động cơ. Giữ máy khi tiếng động tự kể được câu chuyện. Không đặt nhạc mới chỉ vì đổi góc hay chuyển địa điểm.

## Trường riêng trong storyboard

- Dùng `cast` như mẫu cho vai mới. Kiểu `hero, cap, bob, elder, bun, long, driver, twins` cùng bốn màu mã hex. Hoặc dùng `channel` theo [hồ sơ đa giọng](../roblox-studio-shorts/references/channels.md) khi người dùng chọn thư viện kênh. Đọc persona và cách nói từng vai. Không khai báo đồng thời cả hai.
- `actor` là người đang thấy. `action` có thể là ID bạn diễn, khi đó đặt `leadAction, duoAction, duoFace`. Đặt `moveFrom, moveTo` và `duoFrom, duoTo` theo tọa độ [x,z]. Với `cast`, bỏ `speaker` cho lời dẫn ngoài hình. Ghi ID người phát ngôn cho thoại trực tiếp để kích hoạt miệng theo biên độ. `speaker` tự nó không đổi giọng tổng hợp.
- `tone` điều khiển lời đọc, chọn `normal, banter, joke, punchline, serious, suspense, chapter_title`. `cue` là cụm duy nhất trong câu, đúng dấu và ranh giới từ. Dùng `before`, `afterFace`, `afterAction`, `afterActor` hoặc `afterSet` để đổi hình ở `hit`. Chữ nhấn đỏ tại cụm cue, đặt `highlight:false` nếu không cần. Chia câu khi có nhiều mốc.
- `start/end` lấy từ giọng đo được. `hit` ước lượng từ đáy năng lượng theo âm tiết. Khi nghe lệch, đo `cueOffset` tính bằng giây từ đầu câu trong WAV gốc, trước khi đổi tốc độ, nằm giữa hai mốc âm tiết lân cận. Không chia đều thời gian. Bỏ `seconds` để theo độ dài bản đọc cộng 0,26 giây. Nếu cần thời lượng cố định, kiểm tra hệ số co giãn 0,86–1,18.
- `set:"station"` có `train:"parked"` hoặc `"depart"` để tàu chạy tại cue. `prop:"lantern"` với `lamp:"off"`, `"on"` hoặc `"ignite"` đặt đèn lên trụ, trạng thái cuối bật sáng và phát tiếng công tắc tại cue. Không đặt `lamp` cho đèn cầm tay. Chọn `sfx:"none"` để bỏ tiếng động của dòng, `"click"` để thêm một tiếng bật.
- Muốn đạo cụ hay hành động mới, bổ sung mô hình và chuyển động tương ứng vào bộ dựng dùng chung, cập nhật danh sách kiểm tra trong `story.py`, rồi kiểm hình trước khi đưa vào câu chuyện.

## Phối nhạc theo tình tiết

Gắn `mood` đầu tiên tại dòng muốn nhạc bắt đầu. Các dòng tiếp chỉ ghi khi đổi cảm xúc. Bỏ khóa hoặc lặp cùng giá trị sẽ giữ nhạc liên tục. Chọn theo điều người xem vừa hiểu. Mốc đầu là `start`, các lần đổi sau là `hit`. Bộ phối làm nhỏ nhạc dưới giọng, chồng đuôi tối đa 0,48 giây và giữ riêng tiếng động.

| mood | Khi dùng | Âm thanh |
|---|---|---|
| curious | Bắt đầu thấy quy luật | Ba nốt gõ gỗ, điểm âm cao |
| playful | Lần thử gây cười | Nốt nảy ngắn, nhịp nhanh |
| tense | Cái giá trở nên cụ thể | Hạ quãng, thêm nhịp trầm |
| reveal | Bằng chứng đổi nghĩa | Rút nền tối đa 0,30 giây trước hit, giữ lời và tiếng vật cho tới mood tiếp theo |
| sad | Người kể chấp nhận mất mát | Ba nốt đi xuống, ngân thưa |
| warm | Một người lựa chọn giúp người kia | Giai điệu trở lại với bè ấm, đuôi dịu |

**Bài luyện Chiếc đèn nói dối** dùng cùng một vật để chốt hai ý khác nhau. Trong [Đèn sân ga](assets/den-san-ga.json), Hà nói không sợ, đèn sáng gây cười. Khi lỡ tàu, Bình cũng nói không sợ, cùng ánh đèn lại khiến cậu ngượng. Để Hà đi chậm đợi Bình. Nếu khán giả không nhận ra hai lời nói dối, sửa hướng nhìn, thời điểm bật đèn và ánh hắt trước khi thêm chữ.

## Chạy từ gốc repo

Cần Python với NumPy, SciPy, SoundFile, Pillow, Playwright, bộ giọng của repo, Edge, FFmpeg và ffprobe. Dùng bản Three.js r170 trong kho. Thay mẫu bằng JSON tập mới và dùng thư mục tạm riêng. Với `channel`, bỏ đối số `--voice` để dùng người kể đã khai báo.

```powershell
$s = '.agents/skills/threejs-story-shorts'
$spec = "$s/assets/den-san-ga.json"
$job = '_work_tmp/den-san-ga'
python -B "$s/scripts/story.py" $spec $job --validate
python -B voice/speak.py --voice nam-minh-mac-dinh --script $spec --out-dir $job
python -B "$s/scripts/story.py" $spec $job
```

Kiểm `WebGL 2.0` trong log, xem `sheet-*.jpg` và nghe `mood_mix.wav`. Đối chiếu `shots.json`, `paced.wav`, `mood_bgm.wav`, `mood_foley.wav` tại hook, vật chứng, đoạn lặng và kết. Nếu sửa lời, tone, giọng hoặc nhịp nghỉ thì tạo lại giọng. Nếu đổi hình hoặc nhạc thì chạy lại preview và render. Chỉ tiếp tục khi bước trước thành công.

```powershell
python -B "$s/scripts/story.py" $spec $job --render --jobs 2
```

Xem và nghe `training.mp4` đã giải mã, kiểm động tác, tay chạm vật, khẩu hình, dấu tiếng Việt, điểm cắt, màu và âm lượng. Chỉ xuất bản đã duyệt. Không dùng `--name` của bộ dựng cũ vì sẽ phối lại vòng nhạc cũ.

```powershell
python -B "$s/scripts/story.py" $spec $job --publish Den-San-Ga
```

Lệnh trên kiểm QC, giữ nguyên bản phối và chuyển đúng một MP4 sang `output/Den-San-Ga-9x16/`. Xác minh tệp rồi dọn đúng thư mục tạm và cache do tập này tạo theo AGENTS.md. Giữ nguyên dữ liệu nguồn và công việc khác.

[WebGL2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) là giao diện vẽ trên canvas trong trình duyệt. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) của Three.js dùng giao diện này để vẽ cảnh 3D. FFmpeg nhận khung hình và âm thanh để đóng gói MP4.
