---
name: video-nhan-vat-khoi
description: Làm video dọc 9:16 kể chuyện (storytime) bằng nhân vật 3D dạng khối kiểu game khối, tiếng Việt. Có giọng đọc AI, phụ đề nhảy theo từng chữ, chữ 3D lớn bật lên đúng lúc, đám đông, nhiều góc máy. Dùng khi người dùng muốn làm video kể chuyện nhân vật khối / kiểu Roblox, video storytime TikTok/Reels/Shorts, hoặc đưa vào một ý tưởng, câu chuyện, kịch bản và nhờ dựng thành video hoạt hình khối.
---

# Video nhân vật khối: kể chuyện kiểu game khối

Biến một ý tưởng thành video MP4 9:16 (1080×1920), quay hoàn toàn trên máy bằng three.js + Chromium. Không cần Roblox Studio, không cần API trả phí. Giọng đọc dùng dịch vụ đọc miễn phí của Microsoft Edge, nên cần mạng.

## Quy trình (làm theo đúng thứ tự)

1. **Kiểm tra máy** (lần đầu): `npm run setup` rồi `npm run check`. Thiếu ffmpeg thì hướng dẫn cài (Windows: `winget install Gyan.FFmpeg`, macOS: `brew install ffmpeg`).
2. **Viết kịch bản** vào `du-an/<ten>/story.json`:
   - Tạo khung: `node scripts/new.mjs "Tên chuyện"`, hoặc chép một ví dụ gần nhất bằng `--mau tet-khong-cui`.
   - Đọc `prompts/viet-kich-ban.md` (công thức móc câu → biến cố → twist → câu hỏi kết) và `docs/tham-chieu.md` (mọi khóa hợp lệ: bối cảnh, vị trí, góc máy, động tác, nét mặt, đồ cầm).
   - Mỗi `say` 5–14 chữ, một ý. Đổi góc máy hoặc bối cảnh mỗi câu. Có 2–4 chữ 3D (`word`) và ít nhất một cảnh đám đông.
   - Chỉ dùng tên bối cảnh, vị trí, động tác có trong `docs/tham-chieu.md`. Tên sai thì engine rơi về mặc định và cảnh sẽ lệch.
3. **Giọng đọc**: `node scripts/voice.mjs du-an/<ten>/story.json`
   - In ra số cảnh và độ dài video.
   - Nếu dịch vụ đọc lỗi, script tự thử lại. Thử mãi không được thì nó ước lượng mốc chữ và báo "mốc chữ ước lượng" (vẫn dùng được).
4. **Soát hình trước khi quay**: `node scripts/render.mjs du-an/<ten>/story.json --sheet --size 540`
   - Mở `du-an/<ten>/build/contact-sheet.jpg`: mỗi ô là khung giữa của một cảnh.
   - Xem kỹ: mặt nhân vật có lọt khung không, có vật gì che không, chữ 3D có bị cắt không.
   - Lỗi thường gặp: máy đứng sau lưng thì đổi `camSide`; xa hoặc gần quá thì đặt `camDist`; hai người lọt ngoài khung thì dùng `doi-dien`.
   - Sửa `story.json`, chạy lại bước 3 (câu cũ đã lưu, chạy rất nhanh) rồi bước 4.
5. **Quay**: `node scripts/render.mjs du-an/<ten>/story.json --size 1080 --jobs 3`
   - Ra file `du-an/<ten>/out/<ten>.mp4`.
   - Thêm `--music nhac.mp3` nếu người dùng có nhạc nền (nhạc tự hạ nhỏ dưới giọng đọc).
   - Cả ba bước gộp lại: `node scripts/make.mjs du-an/<ten>/story.json`.
6. **Giao cho người dùng**:
   - Đường dẫn MP4, độ dài video, ảnh soát cảnh.
   - Gợi ý caption kèm câu hỏi cuối video để kéo bình luận.

Máy có card đồ họa quay khoảng 20 khung/giây ở 1080p (1 phút video mất khoảng 1,5 phút). Máy không có GPU vẫn quay được nhưng chậm hơn nhiều; khi đó dùng `--size 720` để xem thử.

## Ví dụ có sẵn (`examples/`)

| Thư mục | Thể loại | Độ dài |
|---|---|---|
| `tet-khong-cui` | Kể chuyện ấm áp: làng tuyết, quảng trường, trong nhà, đống lửa đêm, đám đông 80 người | 56s |
| `kiem-tra-15-phut` | Hài học đường: lớp học, bảng đen, phản ứng cận mặt | 16s |
| `hanh-lang-phong-50` | Kinh dị nhẹ: hành lang tối, đèn pin, đèn chớp, twist hài | 17s |
| `vuot-may` | Thử thách nhảy bục trên mây, khối đỏ, thanh xoay, về đích | 16s |

Mỗi ví dụ có `story.json`; chạy `node scripts/make.mjs examples/<ten>/story.json` để quay ra `out/<ten>.mp4` (video đã quay sẵn xem ở https://www.mmowithai.com/resources/video-nhan-vat-khoi). Bắt đầu từ ví dụ cùng thể loại sẽ nhanh hơn viết từ đầu.

## Giới hạn và cách xử lý

- Chỉ có 8 bối cảnh dựng sẵn (xem bảng trong `docs/tham-chieu.md`). Câu chuyện ở nơi khác thì chọn bối cảnh gần nhất và dùng `sign` / `props` / `board` để gợi nơi chốn. Cần bối cảnh mới thì thêm hàm vào `SETS` trong `engine/world.js` theo mẫu các bối cảnh có sẵn.
- Nhân vật là khối, không có ngón tay, khớp chỉ xoay ở vai, hông và cổ. Đó là phong cách, không phải lỗi.
- Không đưa logo, tên game hay nhân vật có bản quyền vào video. Chỉ tả phong cách "nhân vật khối".
- Giọng đọc có 2 giọng tiếng Việt: `vi-VN-NamMinhNeural` (nam) và `vi-VN-HoaiMyNeural` (nữ).
- Muốn hình "thật" hơn cho vài cảnh: xuất ảnh bằng `--still <giây>` rồi theo `prompts/video-ai.md` để đưa sang Kling, Hailuo, Sora…

## Cấu trúc

```
engine/      player.html + engine.js (máy quay, phụ đề, chữ 3D), avatar.js (nhân vật), world.js (bối cảnh), tex.js (mặt, áo, chữ vẽ bằng canvas), fonts/
scripts/     voice.mjs, render.mjs, make.mjs, new.mjs, check.mjs, lib.mjs
docs/        tham-chieu.md (mọi khóa của story.json)
prompts/     viet-kich-ban.md (công thức + 24 ý tưởng), video-ai.md (đưa sang AI video)
templates/   story.mau.json
examples/    4 video mẫu
du-an/       dự án của bạn
```
