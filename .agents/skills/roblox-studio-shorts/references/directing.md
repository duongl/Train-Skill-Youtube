# Bảng cảnh và bàn giao

Dùng assets/demonstration.json làm hợp đồng dữ liệu. Đường dẫn dưới đây tính từ thư mục skill. Khi dựng một truyện khác, thêm đạo cụ và hành động theo nghĩa trong thư viện chung. Tránh nhánh xử lý dựa vào tên phim hay số thứ tự câu.

| Trường | Giá trị |
|---|---|
| id, text, tone | Chuỗi duy nhất, lời kể tiếng Việt, một trong bảy tone trong persona. Viết số bằng chữ nếu cần khóa cách phát âm. |
| set | road, stop, inside hoặc shop. Xây thêm cảnh ở assets/sets.js và bật/tắt trong film.js. |
| light | sun, night, memory |
| actor | boy, kid, driver, gran, young. kid và young là phiên bản hồi tưởng. Khai báo ngoại hình ở cast.js. |
| action | look, point, wave, reach, run, shake, sit, hide, hoặc ID nhân vật thứ hai cho cảnh đôi. |
| face | calm, grin, wow, sad |
| prop | none, bus, box, tag, dated, pile, clock, phone, key, bread, meal, crumbs, glow, fridge |
| cue | Cụm từ riêng biệt khớp chính xác đầu từ, kể cả dấu câu. Mặc định dùng lần đầu xuất hiện. Không có cue thì bỏ trống. |
| before | Đạo cụ đầu cảnh trước cue. Đặt none để chờ tới từ khóa mới xuất hiện. |
| afterSet, afterActor | Chuyển nơi hoặc chuyển người tại cue nếu cần. |
| shot | wide cho toàn cảnh, detail để đọc vật chứng, close để xem phản ứng, table cho góc bàn. Bỏ trống để máy chọn. |
| fx | listen để ghé tai, drop để rơi, reverse để đảo kim, open để mở nắp, together cho ghế đôi, release để mở nhiều hộp. |

Trong scripts/timing.py, mỗi câu dùng start, end của CLI, áp dụng cùng hệ số atempo với lời kể. Tối ưu đường phân tách âm tiết qua các vùng năng lượng thấp, có trọng số theo độ dài tiếng và dấu câu. Đây là ước lượng, không phải bản chép từng từ đã xác minh bởi người nói. Đặt lại cue khi kiểm ảnh thấy lệch. Nếu hệ số giãn vượt 0,86–1,18, sửa độ dài lời hoặc tốc độ giọng rồi dựng lại.

Giữ âm thanh rời cho tới khi dựng xong. scripts/soundtrack.py dùng vòng nhạc 6/8 dài 19,2 giây. Dùng cùng một vòng cho cả tập. Tiếng xe, bước chân, chuông, nhịp đồng hồ và tiếng bật hộp chạy theo mốc câu hoặc cue. Khi thêm hiệu ứng, rà cả âm lượng bản AAC giải mã lại bằng scripts/video_qc.py ở gốc repo.

## Dựng thử trong Roblox Studio

Chạy từ gốc repo bằng các biến như SKILL.md.

```powershell
python "$skill/scripts/render.py" $spec $job --studio
```

Nhập HayHoStoryboard.rbxmx từ thư mục làm việc dưới StarterPlayer > StarterPlayerScripts vào một place trống. Kiểm tra LocalScript HayHoStoryboard và các StringValue con. Chọn giả lập thiết bị dọc rồi Play tại máy. Không cần đăng game hay tải asset. Mã Luau đặt cảnh thử ở cao độ 500, dùng [Camera Scriptable](https://create.roblox.com/docs/reference/engine/classes/Camera) và trả camera sau khi chạy xong.

Đây là bản bố trí để kiểm tra chiều sâu, các mốc cắt, cử động và phụ đề. Studio nội suy biến đổi đầu và cuối của từng cú máy. Part cơ bản, mặt chữ, màu phẳng và camera giản lược không giữ đầy đủ texture, động tác tuần hoàn, âm thanh và hiệu ứng của bản WebGL. Bản MP4 được kết xuất riêng bằng Three.js. Tệp bố trí tạm có thể tái tạo từ kịch bản và timeline. Không chuyển nó vào output hay commit bản dựng tạm.
