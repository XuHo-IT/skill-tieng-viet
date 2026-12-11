# Đăng đa kênh qua PostĐaKênh (`dang-da-kenh-postdakenh`)

Skill miễn phí giúp AI agent đăng ngay hoặc hẹn giờ một video, ảnh, bài chữ lên TikTok, YouTube, Facebook, Instagram, Threads,
LinkedIn, Telegram, Zalo OA, Pinterest cùng lúc qua API của PostĐaKênh — và **kiểm lỗi trước khi đăng**.

**Dành cho:** người làm video ngắn đăng nhiều kênh, chủ shop, người quản lý nhiều fanpage, đã có hoặc định dùng PostĐaKênh.

**Làm được:**
- Lấy danh sách kênh đã kết nối.
- Kiểm plan theo luật từng nền tảng: TikTok mặc định chỉ mình bạn xem, YouTube mặc định riêng tư, Reels chỉ nhận video 3–90
  giây, TikTok ảnh không nhận PNG, Threads giới hạn 500 byte, video Threads kèm chủ đề hay lỗi, Instagram tối đa 5 hashtag, giờ
  hẹn đã qua, comment đầu sai nền tảng.
- Đổi giờ Việt Nam sang UTC, in payload chạy thử; chỉ đăng thật khi bạn xác nhận (`--that`).
- Tải media lên, tạo bài, lưu id bài; sau giờ đăng kiểm trạng thái từng kênh và chỉ ra kênh nào cần đăng bù.

**Không làm:** không kết nối kênh hộ bạn (làm trong app PostĐaKênh), không viết caption (dùng skill viết caption riêng), không in
hay lưu API key của bạn.

## Cần gì

- Tài khoản PostĐaKênh có gói đang hoạt động và các kênh đã kết nối. Chưa có: đăng ký tại https://postdakenh.com/?ref=mmowithai
  — đây là link giới thiệu (affiliate) của MMOwithAI: MMOwithAI có thể nhận hoa hồng, giá bạn trả không tăng.
- API key của bạn (PostĐaKênh: **Cài đặt → Dự án → API Key**), đặt vào biến môi trường `POSTDAKENH_API_KEY` hoặc file `.env`.
- Claude Code hoặc Codex có quyền chạy lệnh và gọi mạng ra `api.postdakenh.com`. Python 3 (không cần cài thêm thư viện).
  ffprobe (đi kèm ffmpeg) để tự đo thời lượng video — không có thì ghi `thoi_luong_giay` trong plan.
- Chi phí: phí gói PostĐaKênh của bạn. Skill không tốn thêm gì.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `dang-da-kenh-postdakenh` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Đặt key: tạo file `.env` trong dự án với dòng `POSTDAKENH_API_KEY=<key của bạn>` (nhớ thêm `.env` vào `.gitignore`), hoặc
   đặt biến môi trường cùng tên.
3. Mở phiên Claude Code mới, nói "liệt kê các kênh PostĐaKênh của mình" để thử.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `dang-da-kenh-postdakenh.zip` (mở ZIP ra phải thấy thư mục `dang-da-kenh-postdakenh/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, bật cho phép gọi mạng ra ngoài và thêm domain `api.postdakenh.com`;
   ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill. Media phải được tải lên cuộc trò chuyện trước.

**Codex:** chép thư mục vào `~/.codex/skills/dang-da-kenh-postdakenh/`, đặt `POSTDAKENH_API_KEY` trong môi trường của Codex.

## Thử ngay

- "Liệt kê các kênh PostĐaKênh của mình."
- "Hẹn đăng `video-meo-bep.mp4` lên TikTok, YouTube Shorts, Facebook lúc 20h15 tối mai, caption đây: …"
- "Bài hôm qua đăng lỗi kênh nào không? id bài là …"

Kết quả chạy thử thật nằm trong `vi-du/` (plan có lỗi cố ý, kết quả kiểm, payload, xử lý thiếu key và key sai).

## Hỏi nhanh

**Có tự đăng khi mình chưa đồng ý không?** Không. Mặc định script chỉ chạy thử; skill bắt agent tóm tắt và xin xác nhận trước
khi chạy `--that`.

**Xoá bài trong PostĐaKênh có gỡ bài trên TikTok/Facebook không?** Không. Xoá trên PostĐaKênh chỉ xoá bản ghi ở đó; gỡ bài phải
làm trong app của nền tảng.

**PostĐaKênh có skill chính thức không?** Có (https://postdakenh.com/docs/ai), gọi API bằng curl. Skill này thêm script kiểm lỗi
trước khi đăng và các bẫy gặp khi đăng thật; dùng cái nào cũng được.

---
Muốn biết nên đăng giờ nào, nội dung nào đang chạy tốt trên kênh mình hay kênh đối thủ: xem Soi Kênh của MMOwithAI tại
https://radar.mmowithai.com
