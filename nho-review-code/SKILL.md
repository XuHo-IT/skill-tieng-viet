---
name: nho-review-code
description: Dùng khi vừa xong một nhiệm vụ, một tính năng lớn, hoặc trước khi merge vào nhánh chính - gửi phần thay đổi cho một agent review độc lập để bắt lỗi sớm và kiểm xem đã đáp ứng yêu cầu chưa.
---

# Nhờ review code

Giao cho một agent con làm người review để bắt lỗi trước khi chúng lan ra. Người review chỉ nhận đúng phần ngữ cảnh được soạn kỹ để đánh giá — không bao giờ nhận lịch sử phiên làm việc của bạn.

**Nguyên tắc cốt lõi:** Review sớm, review thường xuyên.

## Khi nào nhờ review

**Bắt buộc:**
- Sau mỗi nhiệm vụ khi làm theo kế hoạch có giao việc cho agent con
- Sau khi xong một tính năng lớn
- Trước khi merge vào main

**Không bắt buộc nhưng đáng làm:**
- Khi đang bị kẹt (cần góc nhìn mới)
- Trước khi tái cấu trúc (để có mốc so sánh)
- Sau khi sửa một lỗi phức tạp

## Cách nhờ

**1. Lấy mã commit (SHA) đầu và cuối:**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # or: git merge-base origin/main HEAD
HEAD_SHA=$(git rev-parse HEAD)
```

**2. Giao việc cho agent con review:**

Tạo một agent con loại `general-purpose`, điền vào mẫu ở [code-reviewer.md](code-reviewer.md) (mẫu giữ nguyên tiếng Anh để agent hiểu chính xác; nếu muốn nhận kết quả tiếng Việt, thêm một dòng cuối prompt: "Trả lời bằng tiếng Việt").

Nếu công cụ của bạn không có agent con (vd Claude.ai bản web), mở một cuộc trò chuyện mới, dán mẫu đã điền cùng nội dung `git diff` vào đó.

**Các chỗ cần điền:**
- `{DESCRIPTION}` - Tóm tắt ngắn bạn đã làm gì
- `{PLAN_OR_REQUIREMENTS}` - Nó phải làm được gì
- `{BASE_SHA}` - Commit bắt đầu
- `{HEAD_SHA}` - Commit kết thúc

**3. Xử lý góp ý:**
- Lỗi Nghiêm trọng (Critical): sửa ngay
- Lỗi Quan trọng (Important): sửa trước khi đi tiếp
- Lỗi Nhỏ (Minor): ghi lại làm sau
- Nếu người review sai: phản biện (kèm lập luận)

## Ví dụ

```
[Vừa xong Nhiệm vụ 2: Thêm hàm đối soát đơn hàng với sao kê ngân hàng]

Bạn: Mình nhờ review trước khi đi tiếp.

BASE_SHA=$(git log --oneline | grep "Task 1" | head -1 | cut -d' ' -f1)
HEAD_SHA=$(git rev-parse HEAD)

[Giao cho agent con review]
  DESCRIPTION: Thêm doiSoatDonHang() và danhDauDaThanhToan(), xử lý 4 loại sai lệch
               (thiếu tiền, thừa tiền, sai nội dung chuyển khoản, trùng giao dịch)
  PLAN_OR_REQUIREMENTS: Nhiệm vụ 2 trong docs/plans/2026-11-30-doi-soat-thanh-toan.md
  BASE_SHA: a7981ec
  HEAD_SHA: 3df7661

[Agent con trả về]:
  Điểm mạnh: Kiến trúc gọn, test dùng dữ liệu thật
  Vấn đề:
    Quan trọng: So sánh số tiền bằng số thực (float), dễ lệch 1₫
    Nhỏ: Số 100 "thần kỳ" làm chu kỳ báo cáo, nên đặt thành hằng số
  Đánh giá: Sửa mục Quan trọng rồi đi tiếp

Bạn: [Đổi sang số nguyên đồng, thêm test]
[Sang Nhiệm vụ 3]
```

## Những lý do ngụy biện thường gặp

| Lý do | Thực tế |
|--------|---------|
| "Tôi tự xem diff luôn cho nhanh, khỏi giao người review" | Bạn là người điều phối — tự đọc diff tại chỗ sẽ đốt mất ngữ cảnh bạn cần để tiếp tục dẫn dắt công việc. Giao cho agent con: diff và phần đánh giá nằm trong ngữ cảnh của nó, chỉ kết luận quay về bạn. |
| "Người review cần toàn bộ lịch sử phiên để hiểu thay đổi" | Đưa cho nó đúng phần ngữ cảnh soạn kỹ, không bao giờ đưa lịch sử phiên. Như vậy người review tập trung vào sản phẩm, không bị cuốn theo dòng suy nghĩ của bạn. |

## Cờ đỏ

**Không bao giờ:**
- Bỏ review vì "đơn giản mà"
- Lờ đi lỗi Nghiêm trọng
- Đi tiếp khi còn lỗi Quan trọng chưa sửa
- Cãi lại góp ý kỹ thuật đúng

**Nếu người review sai:**
- Phản biện bằng lập luận kỹ thuật
- Đưa mã/test chứng minh nó chạy đúng
- Hỏi lại cho rõ

Xem mẫu tại: [code-reviewer.md](code-reviewer.md)
