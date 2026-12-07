# Phân Tích Video Mẫu Tham Chiếu: Sử Thi Odyssey (`59.7s`, 3D Pop-up Papercraft)

Tài liệu bổ sung từ video thực tế dựng bằng bộ máy Three.js + Papercraft (`1280×720` @ `30fps`, `-14.0 LUFS`, `LRA 9.3 LU`) để làm chuẩn mực khi dàn dựng phim ngắn nhiều phân cảnh bằng skill `papercraft`:

## 1. Cấu Trúc Kể Chuyện Phim Ngắn 60 Giây (8 Cảnh — 0 Phụ Đề, 0 Chữ Thừa)
1. **Mở màn bằng kiến trúc pop-up động (`0:00–0:08`)**: Ngựa gỗ thành Troy (`boxFold` + bánh xe nan hoa giấy) mở bản lề cửa bụng thả chiến binh xuống nền gạch đá tím đêm + lửa giấy vàng cam nhấp nháy.
2. **Cắt sang hành trình đường dài (`0:08–0:16`)**: Thuyền Trireme buồm in hình cú vượt biển Aegean xanh sáng; dùng cột khói xoắn ốc mờ ở mép tiền cảnh để tăng độ sâu tilt-shift.
3. **Trận chiến quái vật khổng lồ bằng phù điêu giấy tầng (`0:16–0:27`)**: Mặt Cyclops dựng bằng `extrudedLayerStack` (mắt 1 tròng, mũi, râu xoăn cắt lớp từng tầng) + khói xoắn ốc giấy + ánh lửa hang tím.
4. **Cảnh thử thách tâm lý (`0:27–0:33`)**: Các nàng Siren bay trên ghềnh đá Origami nhọn + sóng âm bằng dải giấy trắng uốn lượn.
5. **Cao trào bão biển & cơ chế quay đồng tâm (`0:33–0:42`)**: Quái vật Scylla cổ gập khớp + **xoáy nước Charybdis gồm 5 đĩa giấy tròn đồng tâm in họa tiết sóng quay ngược chiều nhau** + sóng chữ V gập nổi + mưa trắng rơi dọc.
6. **Không gian tâm linh / cõi âm (`0:42–0:49`)**: Nền vòng tròn triệu hồi màu chàm + linh hồn giấy trắng bán trong suốt vây quanh.
7. **Nội thất điện ảnh & hành động chính xác (`0:49–0:55`)**: Phòng đại sảnh gập hộp in họa tiết gốm đỏ-đen, mũi tên vàng bay xuyên qua 12 lưỡi rìu giấy kèm hạt sao giấy lấp lánh.
8. **Kết mở ấm áp (`0:55–0:59`)**: Chuyển tông ánh sáng sang hổ phách nắng ấm + đàn chim bồ câu giấy trắng bay lên từ khung cửi.

## 2. Công Thức Tạo Cảm Giác "Đỉnh Cao" Cho Phim Papercraft
- **Đổi tông ánh sáng theo từng hồi (`H.mixMood`)**: Luân phiên *Đêm chàm + lửa cam → Biển xanh ban ngày → Hang tím → Bão xám mưa → Cõi âm chàm sáng → Đại sảnh hổ phách ấm* giúp mắt người xem luôn bị cuốn theo từng chuyển cảnh.
- **Kết hợp cơ chế bản lề + đĩa quay + phù điêu tầng**: Không chỉ dựng thẻ đứng — hãy dùng cửa bụng gập mở (`hinge`), đĩa xoáy nước quay đồng tâm, thân rồng/quái vật nhiều đốt gập và khói xoắn ốc cắt giấy.
- **Thuần hình ảnh điện ảnh (Visual-First)**: Tuyệt đối không chèn phụ đề hay chữ tên nhân vật; mọi cảm xúc truyền qua ánh sáng, chuyển động camera (`polarCameraPos`, `glideSchedule`) và nhạc/foley giấy ấm (`-14 LUFS`).
