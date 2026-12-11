# Chạy thử thật (11/12/2026, Windows 11, Python 3.11, Pillow 12.2)

Máy thử có sẵn Codex CLI (đã đăng nhập ChatGPT) và Antigravity CLI `agy`; có Gemini CLI nhưng không dùng (không có công cụ vẽ ảnh).

| Bước | Lệnh | Kết quả |
|---|---|---|
| Kiểm máy | `tao_anh.py check` | thấy codex và agy, mã thoát 0 — `check.txt` (đường dẫn máy đã thay bằng `%LOCALAPPDATA%`) |
| Xem trước | `tao_anh.py image ... --dry-run` và `series --spec spec.json --only 2 --dry-run` | in lệnh CLI + prompt đầy đủ cho cả hai engine, không gọi CLI — `dry-run.txt` |
| Bảng prompt | `tao_anh.py md --spec spec.json` | `bang-prompt.md`, 3 ảnh, ảnh 2–3 ghi kèm ảnh neo `01.jpg` |
| Tạo ảnh thật | `tao_anh.py series --spec spec.json --only 1` (thứ tự `agy,codex`) | `01.jpg` 1080x1350 tạo bằng `agy` trong 58,9 giây; `01.jpg.json` ghi kèm |
| Lỗi đầu vào | `--ref khong-co.png`; `--thu-tu gemini` | báo lỗi tiếng Việt, mã thoát 2 |

Soát ảnh `01.jpg` theo SKILL.md: ba dòng "Cá kho tộ đúng vị", "3 bước không tanh", "1/3" đúng từng dấu, không có chữ lạ, không
logo. Bố cục, màu đúng khối style. Không cần tạo lại.

Chỉ tạo **một** ảnh thật để tiết kiệm lượt của gói; ảnh 2 và 3 trong `spec.json` chưa tạo. Không thử Codex tạo ảnh thật trong lần
này (đường Codex đã chạy ổn trong quy trình làm kênh trước đó; lần này chỉ kiểm lệnh bằng `--dry-run`). Ảnh trong thư mục này
nén lại còn chất lượng 80 cho nhẹ. Bản `01.jpg.json` đã bỏ mã phiên làm việc của CLI.

Lần chạy đầu `series --dry-run` báo thiếu ảnh neo `01.jpg` (chưa tạo) — đã sửa: ở chế độ xem trước không đòi ảnh neo tồn tại.
