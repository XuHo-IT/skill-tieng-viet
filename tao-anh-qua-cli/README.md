# Tạo ảnh qua CLI có sẵn (`tao-anh-qua-cli`)

Skill miễn phí giúp AI agent tạo ảnh cho bài đăng, carousel, thumbnail bằng **Codex** (gói ChatGPT) hoặc **Antigravity CLI `agy`**
(gói Google) mà bạn đã đăng nhập trên máy. Không cần API key, ảnh tính vào gói bạn đang trả.

**Dành cho:** người làm nội dung mạng xã hội, chủ shop cần ảnh minh hoạ, người làm carousel kiến thức.

**Làm được:**
- Tạo một ảnh hoặc cả bộ carousel cùng phong cách (ảnh 1 làm ảnh neo cho các ảnh sau).
- Yêu cầu chữ tiếng Việt đúng từng dấu, rồi soát lại từng ảnh; sai quá 3 lần thì chuyển sang ảnh không chữ và tự chèn chữ.
- Dùng ảnh tham chiếu nhân vật, sản phẩm của bạn; cắt đúng 1080x1350, 1080x1920, 1280x720.
- Tự chuyển sang engine kia khi một bên lỗi hoặc hết lượt.
- Xem trước lệnh và prompt (`--dry-run`) không tốn lượt; xuất bảng prompt để dán tay vào app ChatGPT/Gemini khi CLI hết lượt.

**Không làm:** không đọc hay dùng file đăng nhập/token của bạn, không gọi máy chủ của hãng ngoài CLI chính thức, không vẽ người
thật hay logo thật, không xoá watermark AI. Chưa làm video.

## Cần gì

- Claude Code hoặc Codex có quyền chạy lệnh trên máy bạn (skill gọi CLI cài trên máy, nên Claude.ai trên web không chạy được
  phần tạo ảnh; vẫn dùng được lệnh `md` để ra bảng prompt).
- Python 3 và Pillow: `pip install pillow`.
- Ít nhất một trong hai:
  - **Codex** (app Codex hoặc `npm i -g @openai/codex`), đã `codex login` bằng tài khoản ChatGPT có gói hỗ trợ tạo ảnh.
  - **Antigravity CLI `agy`**, đã chạy `agy` một lần để đăng nhập tài khoản Google.
- Chi phí: tính vào gói ChatGPT hoặc Google bạn đang trả. Hạn mức ảnh mỗi gói khác nhau và hãng đổi thường xuyên.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `tao-anh-qua-cli` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/tao-anh-qua-cli/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới, nói "kiểm tra máy tạo ảnh được chưa" (skill chạy `tao_anh.py check`).

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `tao-anh-qua-cli.zip` (mở ZIP ra phải thấy thư mục `tao-anh-qua-cli/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill. Trên Claude.ai chỉ dùng được phần viết prompt và bảng prompt dán tay.

**Codex:** chép thư mục vào `~/.codex/skills/tao-anh-qua-cli/`. Lưu ý Codex gọi chính `codex exec` thì nên đặt `--engine agy`
hoặc dùng bảng prompt, tránh gọi lồng.

## Thử ngay

- "Tạo bộ carousel 3 ảnh 4:5 cho bài 'Cá kho tộ 3 bước không tanh', nền kem, chữ nâu."
- "Làm ảnh bìa YouTube 1280x720 cho video so sánh hai nồi chiên, dùng ảnh sản phẩm trong thư mục anh-sp/."
- "Codex hết lượt rồi, xuất giúp bảng prompt để mình dán vào ChatGPT."

Kết quả chạy thử thật nằm trong `vi-du/` (ảnh tạo bằng `agy`, file ghi kèm, bảng prompt, lệnh xem trước).

## Hỏi nhanh

**Có bị khoá tài khoản không?** Skill chỉ gọi CLI chính thức như khi bạn gõ lệnh tay, không đọc token, không gọi API ẩn. Đó là
cách dùng hãng cho phép. Những người bị khoá thường là do lấy token ra gọi thẳng máy chủ — skill cấm việc này.

**Mỗi ngày tạo được bao nhiêu ảnh?** Tuỳ gói và hãng đổi thường xuyên. Xem phần trăm lượt còn lại trong app và tự ghi lại.

**Vì sao không dùng Gemini CLI?** Gemini CLI không có công cụ vẽ ảnh sẵn; extension vẽ ảnh cần API key Gemini tính phí riêng.

---
Muốn dùng ảnh nhân vật, sản phẩm làm thẻ tham chiếu để viết kịch bản cảnh và prompt video AI (Veo, Kling, Seedance) giữ nhân vật
xuyên suốt: xem gói "Kịch bản cảnh và prompt video AI" tại https://www.mmowithai.com/resources/kich-ban-canh-video-ai
