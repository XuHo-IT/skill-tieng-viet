# Caption đa nền tảng (`caption-da-nen-tang`)

Skill miễn phí giúp AI agent viết caption, tiêu đề và hashtag tiếng Việt cho **Facebook, Instagram, Threads, TikTok, YouTube**
từ một video, kịch bản hay bản nháp. AI viết một bản đầy đủ, rút ra bản riêng cho từng nền tảng, rồi chạy script đo độ dài và số
hashtag trước khi đưa bạn.

**Dành cho:** người làm video ngắn, chủ shop online, người quản lý fanpage, ai đăng một nội dung lên nhiều kênh.

**Làm được:**
- Hỏi gộp một lần: tên kênh, xưng hô, có dùng emoji không, hashtag cố định, những thứ không muốn thấy.
- Viết theo luật dễ đọc: một câu hook, một câu hỏi kết, câu nối liền mạch, ít tính từ, không bịa chi tiết.
- Đúng giới hạn mới (ghi nhận 11/12/2026): Instagram tối đa 5 hashtag, Threads 500 ký tự (emoji tính theo byte), tiêu đề
  YouTube 100 ký tự, TikTok 2.200 khi đăng qua công cụ.
- Script `scripts/do_caption.py` báo `OK` / `SỬA` cho từng nền tảng.

**Không làm:** không tự đăng bài, không viết kịch bản video, không chấm "văn AI".

## Cần gì

- Claude Code, Claude.ai (bật Code execution) hoặc Codex bản có hỗ trợ skill.
- Python 3 để chạy script đo (không cần cài thêm thư viện). Không có Python thì skill vẫn viết được, chỉ là AI tự đếm ước lượng.
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `caption-da-nen-tang` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/caption-da-nen-tang/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `caption-da-nen-tang.zip` (mở ZIP ra phải thấy thư mục `caption-da-nen-tang/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên.

**Codex:** chép thư mục vào `~/.codex/skills/caption-da-nen-tang/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Viết caption đăng 5 kênh cho video này, kênh mẹo bếp, xưng mình gọi bạn, không emoji: <dán kịch bản>"
- "Rút gọn caption Facebook này thành bản Threads và tiêu đề YouTube Shorts: <dán caption>"
- "Kiểm tra giúp caption Instagram này có quá số hashtag không, sửa cho đúng."

Kết quả chạy thử thật nằm trong `vi-du/`.

## Hỏi nhanh

**Vì sao Instagram chỉ 5 hashtag?** Instagram giảm giới hạn từ 30 xuống 5 hashtag mỗi bài từ tháng 12/2025. Nguồn trong
`references/gioi-han-nen-tang.md`.

**Nền tảng đổi luật thì sao?** Sửa số trong khối `GIOI_HAN` đầu file `scripts/do_caption.py` và bảng trong
`references/gioi-han-nen-tang.md`.

**Có tự đăng lên các kênh không?** Không. Muốn đăng nhiều kênh cùng lúc, dùng công cụ đăng bài bạn đang có.

---
Cần viết cả kịch bản, lời đọc, soát văn AI và caption Zalo OA: xem gói "Kịch bản video ngắn tiếng Việt" tại
https://www.mmowithai.com/resources/kich-ban-video-ngan
