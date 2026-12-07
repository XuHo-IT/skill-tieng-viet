# Video nhân vật khối: skill làm video kể chuyện kiểu game khối (miễn phí)

Viết một câu chuyện bằng tiếng Việt, ra một video dọc 9:16 có:

- Nhân vật 3D dạng khối: tự chọn da, áo, tóc, mũ, nét mặt.
- **Giọng đọc AI tiếng Việt** (nam hoặc nữ).
- **Phụ đề nhảy theo từng chữ**, tô đỏ từ khóa.
- **Chữ 3D lớn** bật lên đúng lúc giọng đọc nói tới.
- 8 bối cảnh: làng tuyết, quảng trường, đống lửa đêm, trong nhà, cửa nhà, lớp học, hành lang kinh dị, nhảy bục trên mây.
- Đám đông hàng chục người, 9 kiểu góc máy, rung máy, zoom.

Mọi thứ chạy trên máy bạn: không cần Roblox Studio, không tốn tiền API.

## Cài đặt (một lần)

Cần **Node.js 18+** và **ffmpeg**.

```bash
npm run setup     # cài thư viện + trình duyệt quay hình
npm run check     # kiểm tra máy
```

Chưa có ffmpeg: Windows chạy `winget install Gyan.FFmpeg`, macOS chạy `brew install ffmpeg`.

## Dùng với Claude Code (khuyên dùng)

Chép cả thư mục này vào `~/.claude/skills/video-nhan-vat-khoi/` (hoặc `.claude/skills/` trong dự án), rồi nói:

> Làm video kể chuyện nhân vật khối về chuyện cả lớp bị kiểm tra bất ngờ, dài khoảng 40 giây.

Claude sẽ:
1. viết `story.json`;
2. tạo giọng đọc;
3. xem ảnh soát cảnh và tự sửa góc máy;
4. quay MP4.

## Dùng bằng tay

```bash
node scripts/new.mjs "Chuyện của tôi"                         # tạo du-an/chuyen-cua-toi/story.json
# sửa story.json (xem docs/tham-chieu.md và prompts/viet-kich-ban.md)
node scripts/make.mjs du-an/chuyen-cua-toi/story.json          # giọng đọc → ảnh soát → video
```

Xem thử nhanh: thêm `--nhanh` (720p). Thêm nhạc nền: `--music nhac.mp3`.

Từng bước riêng:

```bash
node scripts/voice.mjs  du-an/x/story.json                       # giọng đọc + mốc thời gian
node scripts/render.mjs du-an/x/story.json --sheet --size 540    # ảnh soát mọi cảnh
node scripts/render.mjs du-an/x/story.json --still 12.5          # chụp 1 khung tại giây 12.5
node scripts/render.mjs du-an/x/story.json --from 10 --to 20     # quay thử một đoạn
node scripts/render.mjs du-an/x/story.json --size 1080 --jobs 3  # quay bản cuối
```

## Video mẫu

Xem video đã quay sẵn tại https://www.mmowithai.com/resources/video-nhan-vat-khoi, hoặc tự quay lại: `node scripts/make.mjs examples/vuot-may/story.json`.

| | |
|---|---|
| `examples/tet-khong-cui` | "Cái Tết không có củi": 56 giây, 24 cảnh, đám đông, ngày → chiều → đêm |
| `examples/kiem-tra-15-phut` | Lớp học, bài kiểm tra bất ngờ |
| `examples/hanh-lang-phong-50` | Hành lang khách sạn tối, đèn pin, đèn chớp |
| `examples/vuot-may` | Thử thách 7 bục trên mây |

## Ghi chú

- Giọng đọc dùng dịch vụ đọc miễn phí của Microsoft Edge nên cần mạng. Dịch vụ đôi khi từ chối một số câu; script tự thử lại.
- Máy có card đồ họa quay khoảng 20 khung/giây ở 1080p.
- Phong cách "nhân vật khối" là thể loại chung. Đừng đưa logo, tên game hay nhân vật có bản quyền vào video bạn đăng.
- Ý tưởng quy trình (khóa nhân vật, mỗi cảnh một hành động, soát trước khi quay) tham khảo từ dự án mã nguồn mở `roblox-style-video` (MIT) của yuzhang-zhong. Toàn bộ engine, bối cảnh và kịch bản ở đây được viết mới.
- Font Be Vietnam Pro theo giấy phép SIL OFL (`engine/fonts/OFL.txt`).

Giấy phép: MIT (xem `LICENSE`). Bạn được dùng video làm ra cho mục đích thương mại.
