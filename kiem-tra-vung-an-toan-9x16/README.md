# Kiểm tra vùng an toàn 9:16 (`kiem-tra-vung-an-toan-9x16`)

Skill miễn phí giúp AI agent kiểm tra video dọc và ảnh 4:5 trước khi đăng: chữ, phụ đề, logo có bị thanh tab, caption hay cột
nút tim/bình luận của TikTok, Reels, Shorts che mất không.

**Dành cho:** người dựng video ngắn, chủ shop tự làm video sản phẩm, người làm ảnh carousel.

**Làm được:**
- Phủ vùng bị che lên ảnh hoặc vài khung của video (đỏ = bị che, viền xanh = chỗ an toàn), từng app hoặc gộp tất cả.
- Tự báo chỗ có chữ/chi tiết nằm trong vùng bị che (ước lượng, cần xem lại bằng mắt).
- Kiểm toạ độ tiêu đề, phụ đề, logo, mặt người bạn khai trong file JSON.
- Xuất khung PNG trong suốt cho từng app để đặt làm lớp hướng dẫn trong CapCut hoặc Canva.

**Không làm:** không tự sửa video, không đăng bài. Số vùng an toàn là ước lượng giao diện app, kiểm ngày 11/12/2026 theo Upload-Post
Safe Zone Checker, AdaptlyPost và đo tay (nguồn từng app trong `scripts/vung-an-toan.json`). Số có thể đã cũ; luôn xem lại trong app.

## Cần gì

- Claude Code, Claude.ai (bật Code execution) hoặc Codex bản có hỗ trợ skill.
- Python 3 và Pillow: `pip install pillow`.
- Kiểm video: cần ffmpeg (có `ffmpeg` và `ffprobe` trong PATH). Chỉ kiểm ảnh thì không cần.
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `kiem-tra-vung-an-toan-9x16` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc
   vào `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/kiem-tra-vung-an-toan-9x16/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `kiem-tra-vung-an-toan-9x16.zip` (mở ZIP ra phải thấy thư mục `kiem-tra-vung-an-toan-9x16/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên. Trên Claude.ai kiểm được ảnh; kiểm video cần ffmpeg nên dùng Claude Code trên máy bạn sẽ chắc hơn.

**Codex:** chép thư mục vào `~/.codex/skills/kiem-tra-vung-an-toan-9x16/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Kiểm tra video `review-noi-chien.mp4` xem chữ có bị nút TikTok che không."
- "Xuất giúp mình khung vùng an toàn Reels và Shorts để đặt trong CapCut."
- "Ảnh bìa này đăng cả TikTok, Reels, Shorts thì tiêu đề đặt có ổn không?"

Kết quả chạy thử thật nằm trong `vi-du/` (ảnh mẫu tốt/xấu, video mẫu, bảng khung, khung PNG từng app, nhật ký lệnh).

## Hỏi nhanh

**Vì sao số của các trang hướng dẫn khác nhau?** Không app nào công bố số chính thức cho video thường; các trang đều đo trên
giao diện app, mỗi trang đo một lúc, một máy. Skill ghi nguồn từng số trong `scripts/vung-an-toan.json` để bạn sửa khi cần.

**Lệnh `kiem` báo nhầm?** Lệnh này dựa trên mật độ nét: nền nhiều chi tiết cũng bị báo. Mở ảnh phủ để xem bằng mắt. Có thể nâng
ngưỡng: `--nguong 0.1`.

**Video 16:9 có dùng được không?** Script vẫn chạy nhưng sẽ cảnh báo: khi đăng lên app video dọc, video ngang bị thêm viền hoặc
cắt, nên vùng an toàn không còn đúng.

---
Muốn biến ảnh sản phẩm thành video quảng cáo 9:16 có giọng đọc và phụ đề: xem gói "Ảnh sản phẩm thành
video quảng cáo 9:16" tại https://www.mmowithai.com/resources/video-quang-cao-tu-anh
