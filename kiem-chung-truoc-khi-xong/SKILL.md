---
name: kiem-chung-truoc-khi-xong
description: Dùng khi sắp tuyên bố một việc đã xong, đã sửa được hoặc đã chạy qua, trước khi commit hay tạo PR - bắt buộc chạy lệnh kiểm chứng và đọc kết quả rồi mới được nói "xong"; luôn có bằng chứng trước khi khẳng định.
---

# Kiểm chứng trước khi báo xong

## Tổng quan

**Nguyên tắc cốt lõi:** Luôn có bằng chứng trước khi khẳng định.

**Lách câu chữ của luật này cũng là làm trái tinh thần của luật này.**

## Luật thép

```
KHÔNG TUYÊN BỐ XONG KHI CHƯA CÓ BẰNG CHỨNG KIỂM CHỨNG MỚI
```

Nếu chưa chạy lệnh kiểm chứng ngay trong lượt trả lời này, bạn không được nói là nó đã qua.

## Cổng kiểm tra

```
TRƯỚC KHI khẳng định bất kỳ trạng thái nào hoặc tỏ ra hài lòng:

1. XÁC ĐỊNH: Lệnh nào chứng minh được điều mình sắp nói?
2. CHẠY: Chạy TRỌN lệnh đó (chạy mới, đầy đủ)
3. ĐỌC: Đọc hết đầu ra, xem mã thoát (exit code), đếm số lỗi
4. ĐỐI CHIẾU: Đầu ra có xác nhận điều mình định nói không?
   - Nếu KHÔNG: Nói trạng thái thật, kèm bằng chứng
   - Nếu CÓ: Nói điều đó, KÈM bằng chứng
5. CHỈ KHI ĐÓ: Mới khẳng định

Bỏ bất kỳ bước nào = nói dối, không phải kiểm chứng
```

## Những lỗi hay gặp

| Khẳng định | Cần có | Chưa đủ |
|-------|----------|----------------|
| Test qua | Đầu ra lệnh test: 0 lỗi | Lần chạy trước, "chắc qua" |
| Linter sạch | Đầu ra linter: 0 lỗi | Kiểm một phần, suy diễn |
| Build thành công | Lệnh build: exit 0 | Linter qua, log trông ổn |
| Đã sửa lỗi | Thử lại đúng triệu chứng ban đầu: đã hết | Đã sửa mã, cho là đã hết |
| Test chống lỗi tái phát hoạt động | Đã kiểm vòng đỏ-xanh | Test qua một lần |
| Agent con đã làm xong | Diff trong git cho thấy thay đổi | Agent báo "thành công" |
| Đáp ứng yêu cầu | Đối chiếu từng dòng yêu cầu | Test qua |

## Cờ đỏ - DỪNG

- Dùng chữ "chắc là", "có lẽ", "hình như"
- Tỏ ra hài lòng trước khi kiểm ("Tuyệt!", "Hoàn hảo!", "Xong rồi!"…)
- Sắp commit/push/tạo PR mà chưa kiểm
- Tin báo cáo "thành công" của agent khác
- Dựa vào kiểm tra một phần
- Nghĩ "chỉ lần này thôi"
- Mệt và muốn cho xong
- **BẤT KỲ cách nói nào ngụ ý thành công mà chưa chạy kiểm chứng**

## Chặn ngụy biện

| Lý do | Thực tế |
|--------|---------|
| "Giờ chắc chạy rồi" | CHẠY lệnh kiểm chứng đi |
| "Tôi tự tin mà" | Tự tin ≠ bằng chứng |
| "Chỉ lần này thôi" | Không ngoại lệ |
| "Linter qua rồi" | Linter ≠ trình biên dịch |
| "Agent bảo xong rồi" | Tự kiểm độc lập |
| "Tôi mệt rồi" | Mệt ≠ lý do |
| "Kiểm một phần là đủ" | Một phần chẳng chứng minh gì |
| "Nói khác đi thì luật không áp dụng" | Tinh thần quan trọng hơn câu chữ |

## Mẫu chuẩn

**Test:**
```
✅ [Chạy lệnh test] [Thấy: 34/34 qua] "Tất cả test đều qua"
❌ "Giờ chắc qua rồi" / "Trông đúng rồi"
```

**Test chống lỗi tái phát (TDD đỏ-xanh):**
```
✅ Viết → Chạy (qua) → Gỡ bản sửa → Chạy (PHẢI HỎNG) → Trả lại bản sửa → Chạy (qua)
❌ "Tôi đã viết test chống tái phát" (mà không kiểm đỏ-xanh)
```

**Build:**
```
✅ [Chạy build] [Thấy: exit 0] "Build qua"
❌ "Linter qua rồi" (linter không kiểm việc biên dịch)
```

**Yêu cầu:**
```
✅ Đọc lại kế hoạch → Lập danh sách kiểm → Kiểm từng mục → Báo phần còn thiếu hoặc báo xong
❌ "Test qua, giai đoạn này xong"
```

**Giao việc cho agent con:**
```
✅ Agent báo xong → Xem diff trong git → Kiểm thay đổi → Báo trạng thái thật
❌ Tin luôn báo cáo của agent
```

## Khi nào áp dụng

**LUÔN LUÔN trước khi:**
- BẤT KỲ kiểu tuyên bố thành công/hoàn thành nào
- BẤT KỲ biểu hiện hài lòng nào
- BẤT KỲ nhận xét tích cực nào về tình trạng công việc
- Commit, tạo PR, đánh dấu xong việc
- Chuyển sang việc tiếp theo
- Giao việc cho agent khác

**Luật áp dụng cho:**
- Đúng nguyên văn các câu trên
- Cách nói tương đương, đồng nghĩa
- Mọi hàm ý thành công
- BẤT KỲ lời nào gợi ý việc đã xong/đã đúng

## Ví dụ ngắn (bối cảnh Việt)

Người dùng: "Sửa giúp mình lỗi tính tổng tiền giỏ hàng bị lệch khi có mã giảm giá 50.000₫."

- ❌ "Mình đã sửa hàm `tinhTongTien`, giờ tổng tiền sẽ đúng rồi nhé!"
- ✅ "Đã sửa hàm `tinhTongTien`. Chạy `npm test` → 52/52 qua, trong đó có test mới: giỏ 320.000₫ + mã 50.000₫ → 270.000₫. Đã gỡ bản sửa chạy lại thì test mới hỏng, trả lại thì qua."
