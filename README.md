# Bộ skill miễn phí cho AI agent — bản tiếng Việt

20 skill miễn phí: 12 skill mã nguồn mở được cộng đồng dùng nhiều, MMOwithAI chọn lọc, dịch sang tiếng Việt và đổi ví dụ cho hợp người Việt (tiền ₫, ngày dd/mm/yyyy, Zalo, Shopee…), và 8 skill cho người làm nội dung do MMOwithAI tự viết từ quy trình làm kênh thật. Mỗi skill là một thư mục có file `SKILL.md`, dùng được với Claude Code, Claude.ai, và Codex bản có hỗ trợ skill.

Tất cả đều miễn phí. Skill dịch giữ nguyên giấy phép gốc (MIT hoặc Apache-2.0); 8 skill MMOwithAI tự viết dùng giấy phép MIT (Copyright (c) 2026 MMOwithAI). Mỗi thư mục có `LICENSE` và `NOTICE.md` (tác giả, nguồn, giấy phép; với skill dịch thêm commit gốc và những gì đã sửa).

## Luôn cập nhật

- [CAP-NHAT.md](CAP-NHAT.md): mỗi ngày tự kiểm bản gốc của từng skill dịch (skill MMOwithAI tự viết không có bản gốc). Bản gốc đổi thì tự mở issue "Dịch lại".
- [TRENDING.md](TRENDING.md): repo skill / agent đang lên trong tuần, chỉ chủ đề hợp với làm nội dung, video AI, marketing, SEO, bán hàng, affiliate, và chỉ giấy phép mở. Skill hay trong danh sách này sẽ được dịch dần vào đây.

## Mục lục

| Skill (thư mục) | Tên tiếng Việt | Làm gì | Nguồn | Giấy phép |
|---|---|---|---|---|
| `go-loi-co-he-thong` | Gỡ lỗi có hệ thống | Bắt AI tìm nguyên nhân gốc qua 4 giai đoạn rồi mới sửa | obra/superpowers (`systematic-debugging`) | MIT |
| `viet-test-truoc` | Viết test trước (TDD) | Vòng Đỏ - Xanh - Dọn dẹp cho mọi tính năng và bản sửa lỗi | obra/superpowers (`test-driven-development`) | MIT |
| `lap-ke-hoach-trien-khai` | Lập kế hoạch triển khai | Biến đặc tả thành các nhiệm vụ nhỏ có file, test, lệnh kiểm | obra/superpowers (`writing-plans`) | MIT |
| `kiem-chung-truoc-khi-xong` | Kiểm chứng trước khi báo xong | Cấm nói "xong rồi" khi chưa chạy lệnh kiểm chứng | obra/superpowers (`verification-before-completion`) | MIT |
| `nho-review-code` | Nhờ review code | Gửi thay đổi cho một agent review độc lập trước khi merge | obra/superpowers (`requesting-code-review`) | MIT |
| `bang-tinh-excel` | Bảng tính Excel | Tạo/sửa file .xlsx có công thức chuẩn, tự kiểm lỗi công thức | anthropics/skills (`xlsx`) | Apache-2.0 |
| `viet-thong-bao-noi-bo` | Viết thông báo nội bộ | Báo cáo tuần 3P, bản tin công ty, FAQ cho nhân viên | anthropics/skills (`internal-comms`) | Apache-2.0 |
| `bo-chu-de-mau` | Bộ chủ đề màu | 10 bộ màu + phông có sẵn cho slide, tài liệu, web | anthropics/skills (`theme-factory`) | Apache-2.0 |
| `thiet-ke-giao-dien-web` | Thiết kế giao diện web | Thiết kế landing page/web app có cá tính, tránh kiểu AI đại trà | anthropics/skills (`frontend-design`) | Apache-2.0 |
| `kiem-thu-web-app` | Kiểm thử web app | Cho AI mở trình duyệt Playwright để bấm thử, chụp màn hình, đọc log | anthropics/skills (`webapp-testing`) | Apache-2.0 |
| `viet-copy-ban-hang` | Viết copy bán hàng | Viết chữ cho landing page, trang sản phẩm, không bịa số liệu | coreyhaines31/marketingskills (`copywriting`) | MIT |
| `kiem-tra-seo` | Kiểm tra SEO | Kiểm tra SEO kỹ thuật, trên trang, nội dung; xuất báo cáo ưu tiên | coreyhaines31/marketingskills (`seo-audit`) | MIT |

### Skill cho người làm nội dung (MMOwithAI tự viết)

| Skill (thư mục) | Tên tiếng Việt | Làm gì | Nguồn | Giấy phép |
|---|---|---|---|---|
| `caption-da-nen-tang` | Caption đa nền tảng | Từ một video/kịch bản ra caption, tiêu đề, hashtag đúng giới hạn Facebook, Instagram, Threads, TikTok, YouTube; có script đo | MMOwithAI | MIT |
| `hook-3-giay` | Hook 3 giây | Viết và chấm điểm câu mở 3 giây cho video ngắn, hơn 500 mẫu theo 10 ngách, soát từ dễ phạm luật quảng cáo | MMOwithAI | MIT |
| `research-so-sanh-san-pham` | So sánh sản phẩm trước khi mua | Bảng giá theo ngày, giá theo đơn vị, thông số, dấu hiệu hàng giả và giá ảo từ trang hãng và các sàn | MMOwithAI | MIT |
| `so-tay-kenh` | Sổ tay kênh | Lập sổ định vị, trụ nội dung, giọng, chủ đề cấm, luật đã chốt có ngày, checklist trước khi đăng | MMOwithAI | MIT |
| `lich-dang-hang-ngay` | Lịch đăng hằng ngày | Xếp lịch đăng ngày/tuần cho nhiều kênh theo giờ cao điểm, hạn mức nền tảng; xuất bảng, JSON giờ UTC và file lịch .ics | MMOwithAI | MIT |
| `kiem-tra-vung-an-toan-9x16` | Kiểm tra vùng an toàn 9:16 | Phủ vùng bị nút và chữ của TikTok, Reels, Shorts che lên ảnh/video, báo chữ nằm sai chỗ, xuất khung mẫu cho CapCut/Canva | MMOwithAI | MIT |
| `tao-anh-qua-cli` | Tạo ảnh qua CLI | Tạo ảnh bằng Codex hoặc Antigravity bạn đã đăng nhập, chữ tiếng Việt đúng dấu, không cần API key | MMOwithAI | MIT |
| `dang-da-kenh-postdakenh` | Đăng đa kênh qua PostĐaKênh | Đăng, hẹn giờ lên nhiều mạng qua PostĐaKênh; chạy thử và bắt lỗi trước khi đăng thật | MMOwithAI | MIT |

Mỗi skill tự viết có `README.md` riêng (cài đặt, câu lệnh mẫu, câu hỏi thường gặp), thư mục `vi-du/` là kết quả chạy thử thật, và `references/nguon-tham-khao.md` ghi các skill/công cụ đã tham khảo.

Năm skill lập trình đầu tiên được viết để dùng chung: lên kế hoạch (`lap-ke-hoach-trien-khai`), viết test trước (`viet-test-truoc`), gặp lỗi thì gỡ có hệ thống (`go-loi-co-he-thong`), kiểm chứng trước khi báo xong (`kiem-chung-truoc-khi-xong`), rồi nhờ review (`nho-review-code`). Chúng tham chiếu nhau theo tên mới. Cài riêng lẻ vẫn chạy được.

## Cách cài

Tên thư mục chính là tên skill (trường `name` trong `SKILL.md`). Không đổi tên thư mục và không để `SKILL.md` nằm sâu thêm một cấp.

### Claude Code

1. Chép thư mục skill vào thư mục skills của bạn:
   - Dùng cho mọi dự án: `~/.claude/skills/<ten-skill>/` (Windows: `C:\Users\<ban>\.claude\skills\<ten-skill>\`)
   - Chỉ dùng cho một dự án: `<du-an>/.claude/skills/<ten-skill>/`
2. Kiểm tra: `~/.claude/skills/kiem-tra-seo/SKILL.md` phải tồn tại.
3. Mở phiên Claude Code mới. Claude tự gọi skill khi yêu cầu khớp với phần `description`, hoặc bạn gọi thẳng: "Dùng skill kiem-tra-seo kiểm tra trang chủ của mình".

### Claude.ai (web, ứng dụng máy tính)

1. Nén **thư mục** skill thành file ZIP (ví dụ nén thư mục `bang-tinh-excel` thành `bang-tinh-excel.zip`; trong ZIP phải thấy thư mục `bang-tinh-excel/` chứa `SKILL.md`).
2. Vào **Settings → Capabilities**, bật thực thi mã (Code execution), rồi ở mục **Skills** chọn tải lên và chọn file ZIP.
3. Bật skill vừa tải lên. Trong cuộc trò chuyện, Claude tự dùng khi phù hợp.

Skill có script Python (`bang-tinh-excel`, `kiem-thu-web-app`) cần môi trường chạy mã. Trên Claude.ai, `bang-tinh-excel` chạy được ngay. `kiem-thu-web-app` cần web app chạy trên máy bạn, nên dùng với Claude Code là hợp nhất.

### Codex (OpenAI)

Các bản Codex có hỗ trợ Agent Skills đọc cùng định dạng thư mục `SKILL.md`. Chép thư mục skill vào `~/.codex/skills/<ten-skill>/` (hoặc thư mục skills của dự án). Nếu bản Codex của bạn dùng vị trí khác, xem tài liệu Codex. Skill nào nhắc tới "agent con" thì phần đó chỉ chạy được khi công cụ có tính năng này. Không có thì làm tuần tự trong cùng phiên.

### Cần thêm gì

| Skill | Cần cài |
|---|---|
| `bang-tinh-excel` | Python 3, `pip install openpyxl pandas markitdown`, LibreOffice (để tính lại công thức). Claude.ai có sẵn. |
| `kiem-thu-web-app` | Python 3, `pip install playwright`, `playwright install chromium` |
| `viet-test-truoc`, `go-loi-co-he-thong`, `lap-ke-hoach-trien-khai`, `kiem-chung-truoc-khi-xong`, `nho-review-code` | Dự án có git và có lệnh chạy test |
| `caption-da-nen-tang`, `hook-3-giay`, `research-so-sanh-san-pham`, `so-tay-kenh`, `lich-dang-hang-ngay` | Python 3 để chạy script đo/chấm/xếp lịch (không cần cài thêm gói). Không có Python thì AI vẫn làm theo hướng dẫn, chỉ không đo bằng script |
| `kiem-tra-vung-an-toan-9x16` | Python 3, `pip install pillow`; kiểm video thì cần thêm ffmpeg |
| `tao-anh-qua-cli` | Python 3, `pip install pillow`, và Codex (gói ChatGPT) hoặc Antigravity CLI (tài khoản Google) đã đăng nhập |
| `dang-da-kenh-postdakenh` | Python 3, tài khoản PostĐaKênh có gói đang hoạt động và API key của bạn (đặt trong biến môi trường) |
| Các skill còn lại | Không cần gì thêm |

Trừ `dang-da-kenh-postdakenh` (cần tài khoản PostĐaKênh) và `tao-anh-qua-cli` (dùng gói ChatGPT hoặc Google bạn đang trả), không skill nào cần API key hay dịch vụ trả phí. `kiem-tra-seo` có nhắc tới vài công cụ SEO trả phí (Ahrefs, Semrush) như lựa chọn thêm. Không có chúng skill vẫn dùng được.

## Lưu ý

- Với skill dịch, các file phụ (`references/`, `examples/` của một số skill, mẫu prompt, script) phần lớn vẫn là tiếng Anh gốc. AI đọc tốt nên không ảnh hưởng tới cách dùng. Mã và lệnh giữ nguyên, không đổi hành vi.
- Tên công ty, tên người và số liệu trong các ví dụ đều là hư cấu, trừ chỗ ghi rõ là chạy thử thật (có ngày kiểm và nguồn; số đó có thể đã cũ).
- Danh sách từ cấm, lưu ý luật quảng cáo trong các skill chỉ để tham khảo, không phải tư vấn pháp lý.
- Thấy lỗi dịch hay ví dụ chưa hợp thì báo MMOwithAI để sửa.

## Cảm ơn

Cảm ơn **Jesse Vincent** và cộng đồng [Superpowers](https://github.com/obra/superpowers), **Anthropic** với kho [anthropics/skills](https://github.com/anthropics/skills), và **Corey Haines** cùng cộng tác viên [marketingskills](https://github.com/coreyhaines31/marketingskills). 12 skill dịch trong bộ này là công sức của họ, được chia sẻ theo giấy phép mở. MMOwithAI chỉ dịch và chỉnh lại cho người Việt dễ dùng. Bản dịch không được các tác giả gốc bảo trợ hay xác nhận.
