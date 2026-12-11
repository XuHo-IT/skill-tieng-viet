# Hook 3 giây (`hook-3-giay`)

Skill miễn phí giúp AI agent viết và chấm **hook 3 giây đầu** cho video ngắn tiếng Việt (TikTok, Reels, Shorts, Facebook).
AI hỏi người xem là ai và video thật sự trả được gì, viết 10 hook theo nhiều kiểu mở khác nhau, chấm theo thang 7 tiêu chí kèm
cổng luật quảng cáo, rồi đưa 3 hook tốt nhất, mỗi hook đủ bộ ba: hình mở đầu, chữ trên màn hình, câu nói đầu.

**Dành cho:** người làm video ngắn, chủ shop, người làm affiliate, người dạy học online, môi giới, chủ quán.

**Có gì trong skill:**
- `SKILL.md`: quy trình 4 bước, 12 kiểu hook có mẫu tiếng Việt, thang chấm 7 tiêu chí.
- `references/ngan-hang-hook.md`: hơn 500 mẫu hook có chỗ trống cho 10 ngách (quán ăn, mỹ phẩm–spa, bất động sản, khoá học,
  công nghệ–AI, tài chính cá nhân, mẹ và bé, thời trang, du lịch, đồ gia dụng–affiliate) và mẫu dùng chung.
- `references/tu-cam-va-rui-ro.md`: từ dễ vi phạm luật quảng cáo ("chữa khỏi", "cam kết sinh lời", "số 1"…) và cách nói thay.
- `scripts/cham_hook.py`: đếm âm tiết, ước số giây đọc, báo câu dài quá 3 giây, thiếu chi tiết cụ thể, có từ rủi ro hay giật tít.
  Script là **công cụ đo hỗ trợ**, không thay người chấm.

**Không làm:** không dựng video, không hứa hook nào "viral".

## Cần gì

- Claude Code, Claude.ai (bật Code execution) hoặc Codex bản có hỗ trợ skill.
- Python 3 cho script (không cần cài thêm thư viện). Không có Python thì skill vẫn viết và chấm được, chỉ thiếu phần đo.
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `hook-3-giay` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/hook-3-giay/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `hook-3-giay.zip` (mở ZIP ra phải thấy thư mục `hook-3-giay/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên.

**Codex:** chép thư mục vào `~/.codex/skills/hook-3-giay/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Viết hook cho video review nồi chiên không dầu 5 lít, người xem là sinh viên ở trọ, video có cảnh chiên gà 15 phút."
- "Chấm giúp 5 hook này, cái nào nói được trong 3 giây: <dán hook>"
- "Cho mình 20 mẫu hook ngách spa, không dùng từ dễ dính luật quảng cáo."

Kết quả chạy thử thật (video mẹo Excel) nằm trong `vi-du/`.

## Hỏi nhanh

**Vì sao giới hạn khoảng 12 âm tiết?** Đọc vừa phải khoảng 4 âm tiết mỗi giây, nên 3 giây là khoảng 12. Người đọc nhanh hay chậm
thì đổi bằng `--toc-do`.

**Điểm script thấp có nghĩa là hook dở không?** Không hẳn. Script chỉ đo 4 tiêu chí bằng luật đơn giản; "Rõ", "Giữ lời",
"Khớp hình" phải xét bằng nội dung video.

**Danh sách từ rủi ro có thay được tư vấn pháp lý không?** Không. Đó là danh sách soát nhanh; chạy quảng cáo ngành có điều kiện
(y tế, mỹ phẩm, tài chính, bất động sản, giáo dục) thì hỏi người có chuyên môn.

---
Cần dựng cả video 9:16 theo ngành và rà luật quảng cáo từng ngành: xem gói "Dựng video 9:16 theo ngành" tại
https://www.mmowithai.com/resources/dung-video-theo-nganh
