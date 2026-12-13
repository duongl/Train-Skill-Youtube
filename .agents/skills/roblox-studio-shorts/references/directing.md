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
| readAddress | Chỉ bật khi thoại nói đến tên ghi trên hộp. Tên này là tên nhân vật. |
| before | Đạo cụ đầu cảnh trước cue. Đặt none để chờ tới từ khóa mới xuất hiện. |
| afterSet, afterActor | Chuyển nơi hoặc chuyển người tại cue nếu cần. |
| shot | wide cho toàn cảnh, detail để đọc vật chứng, close để xem phản ứng, table cho góc bàn. Bỏ trống để máy chọn. |
| move, reveal | Chuyển động trước và sau cue. Chọn pull, push, pan, crane, punch, arc hoặc track. |
| fx | listen để ghé tai, drop để rơi, reverse để đảo kim, open để mở nắp, together cho ghế đôi, release để mở nhiều hộp. |

Trong scripts/timing.py, mỗi câu dùng start, end của CLI, áp dụng cùng hệ số atempo với lời kể. Tối ưu đường phân tách âm tiết qua các vùng năng lượng thấp, có trọng số theo độ dài tiếng và dấu câu. Đây là ước lượng, không phải bản chép từng từ đã xác minh bởi người nói. Đặt lại cue khi kiểm ảnh thấy lệch. Nếu hệ số giãn vượt 0,86–1,18, sửa độ dài lời hoặc tốc độ giọng rồi dựng lại.

Giữ âm thanh rời cho tới khi dựng xong. scripts/soundtrack.py dùng vòng nhạc 6/8 dài 19,2 giây. Dùng cùng một vòng cho cả tập. Tiếng xe, bước chân, chuông, nhịp đồng hồ và tiếng bật hộp chạy theo mốc câu hoặc cue. Khi thêm hiệu ứng, rà cả âm lượng bản AAC giải mã lại bằng scripts/video_qc.py ở gốc repo.

## Chỉ đạo hình ảnh

Tham khảo [Bốn mùa đứng yên](https://www.youtube.com/shorts/Ym4JnOCMMMU), đoạn lia ở 73,6 giây. Phân tích bản 360×640 ở 30 fps bằng Lucas–Kanade và phép biến đổi affine trên vùng phía trên phụ đề. Trong 4.498 cặp khung đủ điểm khớp, dịch chuyển tâm trung vị 0,31% bề rộng mỗi khung, phân vị 95 là 2,81%, phân vị 99 là 6,24%. Đây là dịch chuyển ảnh, bao gồm cả vật thể. Phương sai Laplacian trung vị giảm từ 4.080 ở khung gần tĩnh xuống 2.237 khi dịch trên 3,5%. Không suy ra phần mềm gốc từ phép đo này.

- Dàn lớp trước ống kính, vai đang nói và hậu cảnh. Thử qua vai để thấy phản ứng, crane để thấy mặt đường và hướng chạy, punch để đọc đạo cụ. Giữ mặt người nói thoáng. Không quy đổi các số đo trên thành tốc độ cố định.
- WebGL dùng bảy mẫu trong 1/60 giây cho pan và punch nhanh, giới hạn tại biên cú máy. Vẽ phụ đề sau phơi sáng. Dùng Be Vietnam Pro Black trong assets, kiểm tra dấu xếp chồng, đo biên mực và thu cỡ chữ. Xem ít nhất một dải khung liên tiếp ở lúc lia.
- Khi thêm cảnh, giữ vật liệu có bề mặt, bóng tiếp xúc, nắng xiên, ánh sáng môi trường lạnh và phản sáng ấm. Mỗi biển phải có lý do trong truyện. Không in tên trên người hoặc nhắc tên kênh bằng bất kỳ hình thức nào.

## Dự án Roblox Studio

Chạy từ gốc kho sau bước dựng lời bằng các biến trong SKILL.md.

```powershell
python "$skill/scripts/render.py" $spec $job --studio
```

Mở Shorts.rbxlx bằng Roblox Studio, chọn trình giả lập thiết bị dọc 9×16 và Play tại máy. OpeningSet cho biết bố cục mở màn khi biên tập. Khi Play, ShortsPlayer trong StarterPlayerScripts thay cảnh này bằng dàn vai động, vật liệu Studio, mặt vẽ bằng SurfaceGui, ánh sáng và camera theo dữ liệu từng cú máy. Chỉnh bản nguồn rồi xuất lại nếu muốn thay đổi cảnh khi Play. Không cần đăng game. Lưu bản dự án được bàn giao trong studio/ của thư viện nhân vật.

Các tệp Studio dùng Part thay cho lưới tùy biến, cây được giảm mật độ, BlurEffect làm nhòe đều khi lia, không có hiệu ứng phơi sáng theo hướng như bản xem trước. Phông dùng Builder Sans ExtraBold. Kiểm tra trực tiếp góc nhìn, độ sáng, dấu tiếng Việt và mốc thoại khi Play. Âm thanh được ghép sau khi quay để không tải giọng lên Roblox. Ghi riêng vùng hình dọc, không ghi giao diện Studio. Đặt bản ghi dưới _work_tmp, chỉ rõ mốc khung hình đầu tiên và ghép với âm thanh từ bản xem trước đã duyệt của đúng tập bằng scripts/finish_capture.py. Kiểm tra lại đồng bộ ở đầu, giữa, cuối trước khi xuất.

```powershell
python "$skill/scripts/finish_capture.py" $job/capture.mp4 $approvedPreview $job --start 0
```

Giữ bản ghi và tệp ghép thử trong thư mục tạm đến khi duyệt. Chỉ chuyển MP4 đạt chuẩn vào thư mục xuất.
