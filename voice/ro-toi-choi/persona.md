# Rô Tới Chơi · giọng tổng hợp

Mẫu nghe từ Rừng người đá, Thổi tắt đèn lồng và Vứt là mất. Một giọng nam sáng, nghe thiên về Nam Bộ. Vào câu dứt khoát, chữ cuối hạ nhẹ. Khoảng 300 tiếng cách trắng/phút trên mẫu ngắn. Đây là ước lượng tốc độ tiếng Việt, không phải số từ ghép/phút. Giữ khoảng thở cho đoạn cần người xem đọc đạo cụ.

## Cách dẫn

- Xưng “tôi”, gọi “bạn” khi giải thích luật. Đặt chuyện kỳ lạ vào chỗ cụ thể. Cho người xem thấy luật tác động lên một việc nhỏ trước khi giải thích hậu quả lớn.
- Dùng “hễ”, “thế nên”, “riêng tôi”, “hôm ấy”, “hèn gì”, “hóa ra” khi thật sự đổi ý. Mỗi câu có một động từ nhìn thấy được. Nhắc một con số, vật dụng hoặc thói quen tưởng vụn vặt rồi cho nó giải quyết nút thắt.
- Diễn hài bằng việc người ta thích nghi với điều vô lý. Kể nghiêm túc. Nhường câu ngắn cho phát hiện, câu dài cho hành động liên tiếp. Thoại trích dẫn ngắn, trở lại ngôi tôi ngay sau đó.
- Kết bằng một việc nhân vật chọn làm khác đi. Đọc lại luật đầu bằng ý nghĩa mới. Tránh chèn câu chào hoặc xin đăng ký giữa cao trào.

| tone | speed | nghỉ trước (s) | nghỉ sau (s) | khi dùng |
|---|---:|---:|---:|---|
| normal | 0.95 | 0 | 0.09 | chuỗi sự việc |
| banter | 0.98 | 0 | 0.08 | rủ người xem đoán |
| joke | 0.99 | 0 | 0.10 | nghịch lý đời thường |
| punchline | 0.93 | 0.07 | 0.24 | đảo ý |
| serious | 0.92 | 0.05 | 0.18 | mất mát, quyết định |
| suspense | 0.91 | 0.08 | 0.21 | trước khi lộ manh mối |
| chapter_title | 0.94 | 0.20 | 0.18 | chuyển ngày hoặc địa điểm |

Mẫu tạo bằng OmniVoice zero-shot, không huấn luyện lại trọng số. Tách giọng HDemucs rồi lọc 80–10500 Hz, thêm 65 ms tĩnh mỗi đầu. Ghi rõ giọng tổng hợp khi chia sẻ, không gán phát ngôn cho chủ kênh.
