# Chạy thử thật — 11/12/2026

**Đề bài:** "Mình mở kênh dạy nấu cơm nhà 30 phút cho dân văn phòng, lập sổ tay kênh giúp mình." (kênh **hư cấu**, câu trả lời
phỏng vấn do MMOwithAI tự đặt để làm ví dụ).

**Đầu ra:** `kenh-nau-an/` là thư mục kênh sau khi chạy skill:
- `SO-TAY-KENH.md` — sổ đủ 11 mục, có 2 luật được chốt thêm ngày 18/12/2026 (một luật thay luật cũ, dòng cũ gạch đi).
- `chu-de/kho-chu-de.md`, `chu-de/da-lam.json`, `nhan-dien/README.md`, `ngay/` — các file sổ trỏ tới, để script kiểm thấy có thật.

**Kết quả script `scripts/kiem_so_tay.py`:**

| File soát | Kết quả | Mã thoát | Log |
|---|---|---|---|
| `kenh-nau-an/SO-TAY-KENH.md` | 0 lỗi, 0 nhắc | 0 | `kiem-vi-du.txt` |
| `templates/SO-TAY-KENH.mau.md` (mẫu trống) | 86 lỗi (chỗ `{{...}}` chưa điền), 1 nhắc | 1 | `kiem-ban-mau.txt` |
| bản sổ cố tình làm hỏng: xoá mục 11, đổi ngày một luật thành "hôm qua", chèn chuỗi giống API key | 3 lỗi đúng 3 chỗ hỏng; 6 nhắc vì bản hỏng nằm ở thư mục khác nên đường dẫn tương đối không còn | 1 | `kiem-ban-loi.txt` |

Chạy trên Windows 11, Python 3.11.
