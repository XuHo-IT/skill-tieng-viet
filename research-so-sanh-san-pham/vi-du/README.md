# Chạy thử thật — 11/12/2026

**Đề bài:** "Nồi chiên không dầu cho nhà 2–3 người, dưới 2 triệu, cần bảo hành dễ: Philips HD9200/90 hay Xiaomi Mi Smart Air
Fryer 3.5L?"

**Cách làm:** tìm kiếm web, đọc 3 trang công khai (Điện Máy Xanh, FPT Shop ×2) bằng công cụ đọc web, ghi `research.json`, chạy
`python scripts/so_sanh.py vi-du/research.json --out vi-du/bao-cao.md` (mã thoát 1 = có dấu hiệu cần xem).

**Điều lần chạy này cho thấy:**
- Điện Máy Xanh ghi Philips "4,1 lít", FPT Shop ghi "2,4 lít": một bên là dung tích tổng, một bên là dung tích dùng được. Script
  đánh dấu ⚠ thay vì so ngang 2,4 lít với 3,5 lít của Xiaomi (chưa rõ là tổng hay dùng được).
- Trang Điện Máy Xanh của Philips ghi "ngưng kinh doanh" và không hiện giá.
- Cả hai trang FPT Shop chỉ có 9 đánh giá, nên 4,9★ chưa nói lên nhiều.
- Trang Shopee/Lazada không đọc được bằng công cụ đọc web — ghi vào mục "Còn thiếu" thay vì đoán.

**Kết luận theo nhu cầu (AI viết từ bảng):** ngân sách sát và muốn bảo hành dài thì Philips (1.890.000₫, bảo hành 24 tháng); muốn
rẻ hơn gần một nửa và thích điều khiển qua app thì Xiaomi (990.000₫, bảo hành 12 tháng, trang ghi sắp hết hàng). Trước khi mua nên
hỏi Xiaomi 3,5 lít là dung tích rổ hay dung tích tổng.

`bao-cao-mau.md` là kết quả chạy trên `references/mau-research.json` — **dữ liệu ví dụ hư cấu** để thử các luật cảnh báo (giá dưới
70% trung vị, giảm 65% so với giá gạch, hàng xách tay không tem, giá cũ, thiếu số công bố mỹ phẩm, shop ít đánh giá).

Giá trong `research.json` và `bao-cao.md` là giá hiển thị trên FPT Shop, Điện Máy Xanh ngày 11/12/2026 (3 link trong
`references/nguon-tham-khao.md`). Đây chỉ là ví dụ, giá có thể đã cũ.
