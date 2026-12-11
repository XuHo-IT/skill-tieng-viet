# Lịch đăng hằng ngày (`lich-dang-hang-ngay`)

Skill miễn phí giúp AI agent biến một danh sách link, ý tưởng hay video đã làm xong thành **kế hoạch sản xuất** (làm gì, theo lô
nào) và **lịch đăng** (bài nào, kênh nào, giờ nào) cho TikTok, YouTube, Facebook, Instagram, Threads — đã soát lỗi, sẵn để hẹn giờ.

**Dành cho:** người làm nhiều video mỗi tuần, người quản lý vài kênh cùng lúc, chủ shop đăng bài đều đặn.

**Làm được:**
- Phân loại từng món, gộp tin trùng, đối chiếu sổ "đã làm" để không lặp bài cũ.
- Gom việc theo lô: viết một lượt, dựng một lượt, render từng đợt 2–3 video.
- Xếp giờ vào mốc cao điểm (~12h, ~18h, ~20–22h giờ VN), phút lệch ngẫu nhiên tránh :00 và :30, chỉ một bài "đăng ngay",
  bài có hạn chót lên trước, xen kẽ loại bài, hai bài cùng kênh cách nhau ít nhất 60 phút.
- Soát trần bài mỗi 24 giờ của từng nền tảng, trần/ngày bạn tự đặt, hạn mức tháng của gói công cụ đăng.
- Script `scripts/lap_lich.py` xuất `lich.md` (bảng), `lich.json` (giờ VN và giờ UTC cho API hẹn giờ), `lich.ics` (mở bằng Google
  Calendar, Outlook).

**Không làm:** không tự đăng bài, không hỏi hay lưu mật khẩu, API key.

## Cần gì

- Claude Code, Claude.ai (bật Code execution) hoặc Codex bản có hỗ trợ skill.
- Python 3 để chạy script (không cần cài thêm thư viện). Không có Python thì AI tự xếp theo đúng các luật trong SKILL.md.
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `lich-dang-hang-ngay` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/lich-dang-hang-ngay/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `lich-dang-hang-ngay.zip` (mở ZIP ra phải thấy thư mục `lich-dang-hang-ngay/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên.

**Codex:** chép thư mục vào `~/.codex/skills/lich-dang-hang-ngay/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Tuần này mình có 16 video nấu ăn, đăng TikTok và YouTube, món chính thì thêm Facebook nhưng Facebook tối đa 1 bài/ngày. Xếp lịch giúp."
- "Hôm nay có 5 link này, cái đầu là tin nóng, làm kế hoạch ngày và lịch đăng: <dán link>"
- "Gói công cụ đăng của mình còn 48 lượt Facebook/Instagram tháng này, chia giúp cho hết tháng."

Kết quả chạy thử thật (một tuần 16 video của một kênh nấu ăn hư cấu, và 4 bài nhập từ CSV) nằm trong `vi-du/`.

## Hỏi nhanh

**Giờ trong JSON dùng thế nào?** Mỗi bài có `at_local` (giờ VN, +07:00) và `at_utc` (giờ UTC, đuôi Z). Đa số API hẹn giờ nhận UTC.

**Sao chạy lại ra đúng phút cũ?** Lịch cố định theo `--seed`. Muốn bộ phút khác thì đổi số seed.

**Mốc 12h/18h/21h có đúng cho kênh mình không?** Đó là điểm xuất phát chung. Xem giờ khán giả online trong trang thống kê của nền
tảng rồi sửa `config.slots`.

---
Cần đủ bài để lấp lịch: gói "Kịch bản video ngắn tiếng Việt" có skill biến một nội dung thành nhiều bài cho nhiều kênh, xem tại
https://www.mmowithai.com/resources/kich-ban-video-ngan
