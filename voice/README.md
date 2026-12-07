# Kho Giọng Nói (`voice/`) — Train Skill Youtube

Mỗi nhân vật / giọng kênh được lưu trong một thư mục riêng `voice/<ten-nhan-vat>/` để mọi skill (`papercraft`, `phim-ke-chuyen-2d-vector`, `kich-ban-pov`, `lam-video-pov`) chỉ cần gọi đúng tên là dùng ngay.

## Danh sách giọng hiện có

| Mã gọi (`--voice`) | Tên hiển thị | Engine chính | Phong cách | Thư mục |
|---|---|---|---|---|
| `nam-minh-mac-dinh` | Nam Minh Mặc Định | `edge-tts` (`vi-VN-NamMinhNeural`) | Trầm ấm, kể chuyện thần thoại & cổ tích | `voice/nam-minh-mac-dinh/` |
| `vui-ve` | Vui Vẻ (Kênh YouTube Vui Vẻ) | `omnivoice` (GPU Zero-Shot Clone) | Dí dỏm, nhịp nhanh vừa, kể chuyện hài hước lôi cuốn | `voice/vui-ve/` |

## Cách gọi nhanh khi dựng bất kỳ video nào

```powershell
# 1. Liệt kê toàn bộ giọng trong kho
python voice\speak.py --list

# 2. Đọc thử 1 câu bất kỳ
python voice\speak.py --voice vui-ve --text "Hôm nay chúng ta cùng khám phá sự tích Sơn Tinh Thủy Tinh phiên bản sách bật 3D nhé anh em!" --out test_vui_ve.wav

# 3. Lồng tiếng toàn bộ script.json (xuất voice_only.wav + voice_timeline.json)
python voice\speak.py --voice vui-ve --script _work_tmp\Ten-Phim\script.json --out-dir _work_tmp\Ten-Phim
```

## Cấu trúc chuẩn cho mỗi giọng mới thêm vào

```text
voice/<ten-nhan-vat>/
  ├── persona.md         # Cẩm nang văn phong kể chuyện: xưng hô, cách pha trò, ngắt quãng & 4 chế độ chuyển tông
  ├── profile.json       # Cấu hình engine, thông số OmniVoice, tone_presets (tốc độ + pause_before/after) & fallback
  ├── ref_clean.wav      # Mẫu giọng sạch 6–9 giây (24kHz mono, -18 LUFS)
  ├── ref_text.txt       # Transcript tiếng Việt chuẩn xác của ref_clean.wav
  ├── voice_prompt.pt    # Embedding đã mã hóa sẵn cho OmniVoice (tăng tốc x3 lần)
  └── sample_cloned.wav  # File nghe thử nghiệm thu sau khi train/clone
```
