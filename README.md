# Train Skill Youtube — Bộ Skill Sản Xuất Video Hoạt Hình AI Tự Động (Antigravity)

Kho lưu trữ bộ **Antigravity Skills** và **Kho Giọng Nói (`voice/`)** phục vụ sản xuất video kể chuyện & hoạt hình YouTube / Shorts / Reels hoàn toàn tự động bằng code (Three.js, Canvas/SVG, OmniVoice GPU, Edge-TTS, FFmpeg).

## Danh Sách Skills (`.agents/skills/`) & Tài Liệu Phân Tích

| Tên ngắn | Skill (`.agents/skills/`) | Tài liệu phân tích | Mô tả |
|---|---|---|---|
| **2D-Story** | `phim-ke-chuyen-2d-vector` | [2D-Story.md](./2D-Story.md) | Kể chuyện hoạt hình 2D Flat-Vector phong cách HCN Studio / OverSimplified (cổ tích Việt Nam, lịch sử Việt Nam, thần thoại, truyền thuyết đô thị, ma cương thi, vụ án có thật). |
| **PAPERCRAFT** | `papercraft` | [PAPERCRAFT.md](./PAPERCRAFT.md) | Dựng phim hoạt hình 3D **Origami & Pop-up Book** bằng Three.js thuần (vân giấy thật, đổ bóng mềm, macro tilt-shift, tiếng gấp giấy lập thể ấm, render GPU 1080p@30fps). |
| **POV** | `kich-ban-pov` + `lam-video-pov` | [POV.md](./POV.md) | Viết kịch bản & dựng phim ngắn 3D góc nhìn thứ nhất (POV) kinh dị / sinh tồn tương tác bằng Three.js (toon shading, fisheye POV, 16 bối cảnh Việt Nam). |

## Kho Giọng Nói (`voice/`)

Mỗi nhân vật / kênh có một thư mục riêng trong `voice/<ten-nhan-vat>/` chứa `profile.json`, mẫu giọng sạch `ref_clean.wav`, `ref_text.txt` và embedding `voice_prompt.pt` (cho OmniVoice GPU).

```powershell
# Xem danh sách tất cả giọng đang có trong kho
python voice\speak.py --list

# Đọc thử 1 câu bằng giọng kênh Vui Vẻ (clone qua OmniVoice GPU)
python voice\speak.py --voice vui-ve --text "Xin chào các bạn, hôm nay chúng ta cùng khám phá một câu chuyện cực kỳ thú vị!" --out test.wav

# Lồng tiếng cả kịch bản script.json (xuất voice_only.wav + voice_timeline.json)
python voice\speak.py --voice vui-ve --script script.json --out-dir _work_tmp\my-video
```

## Cài Đặt OmniVoice GPU (Clone Giọng Thật Zero-Shot)

```powershell
git clone https://github.com/k2-fsa/OmniVoice.git tools\OmniVoice
python -m venv tools\OmniVoice\.venv
tools\OmniVoice\.venv\Scripts\python.exe -m pip install torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cu128
tools\OmniVoice\.venv\Scripts\python.exe -m pip install -e tools\OmniVoice edge-tts
```

## Quy Tắc Xuất Video (`AGENTS.md`)

1. Xuất thành phẩm duy nhất vào `output\<Ten-Phim>\<Ten-Phim>.mp4` (không để file rác trong `output\`).
2. Toàn bộ tệp tạm đặt ở `_work_tmp\` và xóa sạch 100% sau khi QC đạt chuẩn `-14.0 LUFS`.
