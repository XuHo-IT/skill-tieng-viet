# Sổ tay kênh (`so-tay-kenh`)

Skill miễn phí giúp AI agent lập **sổ tay kênh**: một file `SO-TAY-KENH.md` ghi định vị, giọng, trụ nội dung, nhịp đăng, quy tắc
từng nền tảng, chủ đề cấm và các luật bạn đã chốt. Từ đó mỗi lần nhờ AI viết kịch bản, caption hay lên lịch, nó đọc sổ trước và
làm đúng ý bạn, không phải dặn lại.

**Dành cho:** người mới mở kênh, người làm nhiều kênh cùng lúc, team nhỏ có người quay, người dựng, người đăng.

**Làm được:**
- Hỏi bạn một lượt (18 câu chia 5 nhóm, trả lời ngắn được) rồi viết sổ theo mẫu 11 mục.
- Chép lưu ý luật quảng cáo theo ngành (sức khoẻ, mỹ phẩm, tài chính, BĐS, mẹ & bé, giáo dục, ăn uống) vào mục chủ đề cấm.
- Nhật ký "luật đã chốt": mỗi lần bạn dặn "từ nay…", AI thêm một dòng có ngày; luật mới thắng luật cũ.
- Script `scripts/kiem_so_tay.py` soát sổ: thiếu mục, còn chỗ `{{...}}`, luật không có ngày, lộ API key/token/mật khẩu, đường dẫn
  không có thật.
- Đoạn mẫu để gắn vào `CLAUDE.md` / `AGENTS.md`, để phiên sau AI tự đọc sổ.

**Không làm:** không tự đăng bài, không phân tích số liệu kênh, không thay tư vấn pháp lý.

## Cần gì

- Claude Code, Claude.ai (bật Code execution) hoặc Codex bản có hỗ trợ skill.
- Python 3 để chạy script soát (không cần cài thêm thư viện).
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `so-tay-kenh` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc vào
   `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/so-tay-kenh/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới **trong thư mục kênh của bạn** (để sổ được ghi vào đó).

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `so-tay-kenh.zip` (mở ZIP ra phải thấy thư mục `so-tay-kenh/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên. Trên Claude.ai, tải file `SO-TAY-KENH.md` về máy sau khi AI viết xong.

**Codex:** chép thư mục vào `~/.codex/skills/so-tay-kenh/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Mình mới mở kênh TikTok dạy nấu ăn cho dân văn phòng, lập sổ tay kênh giúp mình."
- "Từ nay video không quá 60 giây và không dùng emoji trong caption, ghi vào sổ tay kênh."
- "Soát lại sổ tay kênh của mình xem còn thiếu gì."

Mẫu trống: `templates/SO-TAY-KENH.mau.md`. Ví dụ đã điền cho một kênh nấu ăn hư cấu và kết quả chạy script: `vi-du/`.

## Hỏi nhanh

**Sổ để ở đâu?** Trong thư mục làm việc của kênh, cạnh `CLAUDE.md`. Mỗi kênh một sổ.

**Sổ dài quá thì sao?** Sổ chỉ tóm tắt và trỏ tới file gốc; chi tiết dài (công thức caption, kịch bản mẫu) để ở file riêng.

**Mục luật theo ngành có đủ để yên tâm không?** Không. Đó là danh sách soát nhanh; quảng cáo trả tiền hay ngành có điều kiện thì
hỏi người có chuyên môn pháp lý.

---
Muốn soi số liệu kênh mình hoặc kênh đối thủ để chốt định vị, trụ nội dung, giờ đăng: xem Soi Kênh tại https://radar.mmowithai.com
