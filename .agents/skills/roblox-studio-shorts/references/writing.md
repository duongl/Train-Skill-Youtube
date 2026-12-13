# Chọn mô típ và triển khai

## Gợi ý thay đổi chủ đề

| Chủ đề | Luật nhìn thấy được | Điều bị hiểu sai | Việc chứng minh ở cuối |
|---|---|---|---|
| Gia đình | Chuyến xe trả đồ cả thị trấn đánh mất | Mất đồ hay để người khác chờ | Nhân vật đến sớm |
| Trường học | Mỗi câu trả lời lấy mất một chữ trên bảng | Bạn học yếu cố tình im lặng | Bạn giữ chữ cuối cho người cần nó |
| Thi đấu | Bảng điểm ghi người chuyền bóng cuối cùng | Cậu bé sợ ghi bàn | Một đường chuyền giúp cả đội về đích |
| Tiệm sửa chữa | Vật đã sửa giữ lại một vết xước của chủ | Tiệm cố tình làm xấu đồ | Dấu riêng giúp đồ tìm về đúng nhà |
| Bí ẩn đô thị | Tấm gương thang máy đi trước một tầng | Có người bám theo | Người trong gương đang tìm cách dẫn đường |

Với nội dung khác, giữ cấu trúc nguyên nhân và hệ quả, thay nghề, động cơ, đạo cụ, hành động chốt. Không bó mọi truyện vào nhân vật bán hàng hoặc huyền bí. Với kiến thức thực tế, phân biệt hư cấu với dữ kiện kiểm chứng được.

- Mở ngay bằng nơi chốn và điều trái khoáy. Đặt vật chứng trong hai hoặc ba câu đầu.
- Cho một người thử luật với chi phí nhỏ. Dùng một tình huống hàng ngày làm người xem bật cười rồi cho chính người kể mắc kẹt.
- Đặt một lời hứa hoặc mốc giờ, hai chi tiết báo trước, một lần thử sai và một manh mối đổi nghĩa. Dồn câu ngắn vào lúc phát hiện.
- Kết bằng một hành động cụ thể để người xem tự hiểu. Đối chiếu câu chốt với hành động đầu, bỏ lời giảng giải thừa. Kiểm tra kể ngôi tôi có biết điều mình thuật lại hay không.

## Ghi nhận từ nguồn, 13/12/2026

Đọc thời lượng nguyên giây từ metadata 101 ID khác nhau trên [trang Shorts](https://www.youtube.com/@rotoichoi/shorts). Trung vị 164 giây, biên 35–180 giây. Bốn ID báo 157 giây gồm mflANEFGv4o, K1sY-YhSjqg, S97483g0yXA và 24Hd3l52Td4. Khi cập nhật dùng yt-dlp --flat-playlist để liệt kê rồi lấy duration từng URL đầy đủ, không suy thời lượng từ ảnh bìa.

| Tập phân tích | Giây audio | LUFS | Năng lượng dưới 1,5 kHz / trên 4 kHz | Số lần vượt ngưỡng đổi hình |
|---|---:|---:|---:|---:|
| [Rừng người đá](https://www.youtube.com/shorts/wWsFp5iMMek) | 161,95 | −14,1 | 91,35% / 0,96% | 92 |
| [Thổi tắt đèn lồng](https://www.youtube.com/shorts/TEA0CBLIGgA) | 173,15 | −14,0 | 91,12% / 0,97% | 85 |
| [Vứt là mất](https://www.youtube.com/shorts/Lh8mygOw69Y) | 158,85 | −14,0 | 90,70% / 0,73% | 90 |

Phổ từ bản trộn mono 24 kHz, cửa sổ Hann 100 ms. FFmpeg scale rộng 160 và select gt(scene,0.26) chỉ ước lượng nhịp đổi hình. Thu hẹp góc ở nét mặt, đưa máy xuống tay và đạo cụ khi xuất hiện bằng chứng, đổi ánh sáng giữa hiện tại và hồi tưởng. Khối hình, phong cách trang phục gợi Roblox. Không có bằng chứng xác định phần mềm của kênh.

Nghe phần nền sau khi tách HDemucs. Đoạn mở 12 giây của Rừng người đá khớp gần mốc 20,46 giây ở cả hai tập còn lại. Tương quan chuẩn hóa lần lượt khoảng 0,66 và 0,35. Đoạn mở cũng lặp sau khoảng 40,92 giây trong chính tập đó. Các đoạn khác có biến đổi, không kết luận một bản nhạc cho mọi video. Dùng nhạc viết riêng theo vòng, âm gõ mềm, giai điệu hơi, điểm chuông, tiếng lướt và va nhẹ ở từ khóa.

Từ [Bots & All](https://www.youtube.com/watch?v=RdjbXyLUr1k) lấy cách đi từ danh sách ý tưởng có tóm tắt sang kịch bản, rồi khóa lời trước hình. Từ [Cash Kali](https://www.youtube.com/watch?v=xYR6AItHfFI) lấy quy trình giữ mẫu mặt theo nhân vật, định thời theo lời, kiểm từng góc trước khi render. Không cần cài gói của bên thứ ba từ mô tả video.
