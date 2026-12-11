# Nguồn tham khảo (khảo sát 11/12/2026)

Trước khi viết, MMOwithAI xem các skill tạo ảnh qua CLI và qua API đang được chia sẻ, chỉ để học ý; không chép mã.

| Skill / công cụ | Làm gì | Điểm yếu thấy được | Skill này làm khác |
|---|---|---|---|
| codex-imagegen-skill (MIT) — https://yazelin.github.io/codex-imagegen-skill/ | Gọi `codex exec` với `$imagegen`, dùng gói ChatGPT | Chỉ một engine; không có dự phòng | Hai engine (Codex, `agy`), tự chuyển khi lỗi/hết lượt, thứ tự đổi được |
| cfircoo/claude-code-toolkit `generate-images` — https://raw.githubusercontent.com/cfircoo/claude-code-toolkit/main/skills/generate-images/SKILL.md | Tạo ảnh qua API | Cần API key, tính phí API | Không cần key, dùng gói đã trả |
| Các skill "nano-banana" (ví dụ ckorhonen/claude-skills, connorads/dotfiles) — https://skills.sh/ckorhonen/claude-skills/nano-banana | Gọi Gemini image qua script + `GEMINI_API_KEY` | Cần key, phí API riêng; một số bọc extension Gemini CLI đang có lỗi đăng ký công cụ | Đi qua Antigravity CLI đã đăng nhập |
| kingbootoshi Nano Banana 2 skill — https://www.claudepluginhub.com/marketplaces/kingbootoshi-nano-banana-2-skill-marketplace | Ảnh tham chiếu, tỉ lệ khung | Tiếng Anh, cần key | Chữ tiếng Việt đúng dấu + bước soát từng ký tự, tối đa 3 lần rồi chuyển ảnh không chữ |

Điểm mới của skill này:
- Bộ carousel đồng nhất: ảnh 1 tự làm ảnh neo phong cách cho các ảnh sau.
- `--dry-run` xem lệnh và prompt không tốn lượt; lệnh `md` ra bảng prompt dán tay khi CLI hết lượt.
- Lấy bản ảnh gốc của Codex (bản Codex tự chép đôi khi bị nén hỏng), ghi lại định dạng thật, trải nền ảnh trong suốt, cắt đúng
  kích thước, ghi file `.json` cạnh mỗi ảnh.
- Luật rõ: không đọc token, không gọi API ẩn, không vẽ người thật/logo thật, không xoá watermark AI.

Gemini CLI (kiểm trên máy thử 11/12/2026, bản 0.71.1): không có công cụ vẽ ảnh sẵn, chưa cài extension nào; extension vẽ ảnh
cần API key Gemini. Vì vậy skill không hỗ trợ Gemini CLI.

Cách gọi Codex/`agy` không người trông, cách lấy ảnh gốc, cách xử lý ảnh trong suốt và luật soát chữ rút ra từ quy trình MMOwithAI
tự làm ảnh cho kênh mạng xã hội, đã khái quát cho mọi kênh.
