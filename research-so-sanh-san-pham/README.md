# So sánh sản phẩm trước khi mua (`research-so-sanh-san-pham`)

Skill miễn phí giúp AI agent so sánh 2–4 sản phẩm cùng loại trước khi bạn xuống tiền: đọc trang chính hãng, chuỗi bán lẻ lớn và
gian hàng chính hãng trên Shopee, Lazada, TikTok Shop, Tiki; lập bảng giá có ngày và nơi bán, tính giá theo đơn vị, rồi chỉ ra các
dấu hiệu nên cẩn thận.

**Dành cho:** người mua online, người hay được nhờ "xem giùm cái nào ngon", chủ shop muốn biết giá thị trường.

**Làm được:**
- Hỏi gộp một lần: sản phẩm nào, dùng cho ai, ngân sách, điều gì quan trọng nhất.
- So thông số theo ngành hàng (điện tử, gia dụng, mỹ phẩm, thực phẩm/TPCN, mẹ & bé, thời trang).
- Giá luôn kèm ngày và nơi bán; tính đ/ml, đ/lít dùng được, đ/ngày dùng để so công bằng.
- Hai nguồn ghi khác nhau thì ghi cả hai, không tự chọn.
- Script `scripts/so_sanh.py` lập bảng Markdown và báo dấu hiệu: giá dưới 70% giá trung vị, giá gạch ảo, ít đánh giá, giá cũ,
  hàng xách tay/không tem, thiếu số công bố hoặc bảo hành.
- Kết luận theo nhu cầu ("cần X thì A, cần Y thì B"), không phán "tốt nhất".

**Không làm:** không đăng nhập tài khoản sàn, không vượt captcha, không cào dữ liệu hàng loạt, không chèn link mua, không khẳng
định một shop cụ thể bán hàng giả.

## Cần gì

- Claude Code, Claude.ai (bật Code execution và tìm kiếm web) hoặc Codex bản có hỗ trợ skill.
- Công cụ tìm kiếm / đọc web của agent để đọc trang công khai.
- Python 3 để chạy script (không cần cài thêm thư viện). Không có Python thì AI tự lập bảng.
- Không cần API key, không tốn phí.

## Cài đặt

Tên thư mục chính là tên skill. Không đổi tên thư mục, không để `SKILL.md` nằm sâu thêm một cấp.

**Claude Code**
1. Chép cả thư mục `research-so-sanh-san-pham` vào `~/.claude/skills/` (Windows: `C:\Users\<tên bạn>\.claude\skills\`), hoặc
   vào `.claude/skills/` của một dự án.
2. Kiểm tra: `~/.claude/skills/research-so-sanh-san-pham/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới.

**Claude.ai (web, app máy tính)**
1. Nén thư mục thành `research-so-sanh-san-pham.zip` (mở ZIP ra phải thấy thư mục `research-so-sanh-san-pham/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật Code execution, ở mục **Skills** bấm tải lên và chọn file ZIP.
3. Bật skill vừa tải lên.

**Codex:** chép thư mục vào `~/.codex/skills/research-so-sanh-san-pham/` (hoặc thư mục skills của dự án).

## Thử ngay

- "Nồi chiên không dầu Philips HD9200 với Xiaomi 3.5L, nhà mình 3 người, dưới 2 triệu, nên mua cái nào?"
- "So giúp 2 tuýp kem chống nắng này cho da dầu, tính giá theo ml: <link 1> <link 2>"
- "Shop này bán máy hút bụi rẻ hơn chỗ khác 40%, có gì đáng ngờ không? <dán ảnh chụp trang shop>"

Kết quả chạy thử thật (đọc trang công khai ngày 11/12/2026) nằm trong `vi-du/`.

## Hỏi nhanh

**Sao không đọc được Shopee/Lazada?** Nhiều trang sàn dựng bằng JavaScript nên công cụ đọc web không thấy giá. Skill sẽ nói thẳng
và nhờ bạn chụp màn hình phần giá, phí ship, đánh giá, tên shop.

**Ngưỡng cảnh báo có đổi được không?** Có: `--nguong-gia 0.6`, `--it-danh-gia 50`, `--gia-cu 7`, `--giam-ao 0.4`.

**Giá trong bảng có đúng mãi không?** Không. Giá và tồn kho đổi theo ngày; bảng là ảnh chụp tại ngày kiểm.

---
Muốn làm video review, so sánh hay top sản phẩm để bán affiliate: xem gói "Review sản phẩm affiliate" tại
https://www.mmowithai.com/resources/video-review-affiliate
