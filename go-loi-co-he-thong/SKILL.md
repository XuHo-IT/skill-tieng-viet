---
name: go-loi-co-he-thong
description: Dùng khi gặp bất kỳ lỗi nào, test hỏng, build hỏng hoặc chương trình chạy khác mong đợi, TRƯỚC KHI đề xuất cách sửa. Buộc tìm ra nguyên nhân gốc qua 4 giai đoạn thay vì đoán mò rồi vá triệu chứng.
---

# Gỡ lỗi có hệ thống

## Tổng quan

**Nguyên tắc cốt lõi:** LUÔN tìm ra nguyên nhân gốc trước khi sửa. Sửa triệu chứng là thất bại.

**Lách câu chữ của quy trình này cũng là làm trái tinh thần của việc gỡ lỗi.**

## Luật thép

```
KHÔNG SỬA GÌ KHI CHƯA ĐIỀU TRA NGUYÊN NHÂN GỐC
```

Chưa xong Giai đoạn 1 thì chưa được đề xuất cách sửa.

## Khi nào dùng

Dùng cho MỌI vấn đề kỹ thuật:
- Test hỏng
- Lỗi trên môi trường thật (production)
- Hành vi lạ, không như mong đợi
- Chậm, tốn tài nguyên
- Build hỏng
- Lỗi khi tích hợp (API thanh toán, webhook, dịch vụ bên ngoài…)

**Càng PHẢI dùng khi:**
- Đang bị hối thúc (lúc gấp là lúc dễ đoán mò nhất)
- Thấy "sửa nhanh một chỗ là xong"
- Đã thử sửa vài lần rồi
- Lần sửa trước không ăn thua
- Chưa hiểu hết vấn đề

**Đừng bỏ qua khi:**
- Lỗi trông đơn giản (lỗi đơn giản cũng có nguyên nhân gốc)
- Đang vội (vội thì chắc chắn phải làm lại)
- Sếp muốn sửa NGAY (làm có hệ thống nhanh hơn loay hoay thử bừa)

## Bốn giai đoạn

PHẢI xong giai đoạn này mới sang giai đoạn sau.

### Giai đoạn 1: Điều tra nguyên nhân gốc

**TRƯỚC KHI thử BẤT KỲ cách sửa nào:**

1. **Đọc kỹ thông báo lỗi**
   - Không lướt qua lỗi hay cảnh báo
   - Chúng thường chứa đúng lời giải
   - Đọc hết stack trace
   - Ghi lại số dòng, đường dẫn file, mã lỗi

2. **Tái hiện được một cách ổn định**
   - Có làm lỗi xuất hiện lại chắc chắn được không?
   - Các bước chính xác là gì?
   - Lần nào cũng bị hay thỉnh thoảng?
   - Nếu không tái hiện được → thu thập thêm dữ liệu, đừng đoán

3. **Xem các thay đổi gần đây**
   - Cái gì vừa đổi có thể gây ra lỗi?
   - Git diff, các commit gần đây
   - Thư viện mới, cấu hình mới
   - Khác biệt giữa các môi trường (máy mình, máy chủ, CI)

4. **Thu thập bằng chứng trong hệ thống nhiều thành phần**

   **KHI hệ thống có nhiều tầng (CI → build → ký ứng dụng, API → service → database):**

   **TRƯỚC KHI đề xuất sửa, gắn thêm điểm ghi log để chẩn đoán:**
   ```
   For EACH component boundary:
     - Log what data enters component
     - Log what data exits component
     - Verify environment/config propagation
     - Check state at each layer

   Run once to gather evidence showing WHERE it breaks
   THEN analyze evidence to identify failing component
   THEN investigate that specific component
   ```
   (Tức là: ở MỖI ranh giới giữa hai thành phần, ghi lại dữ liệu đi vào, dữ liệu đi ra, kiểm tra biến môi trường/cấu hình có được truyền xuống không, trạng thái ở từng tầng. Chạy một lần để thấy hỏng Ở ĐÂU, rồi mới phân tích và đào sâu đúng thành phần đó.)

   **Ví dụ (hệ thống nhiều tầng):**
   ```bash
   # Layer 1: Workflow
   echo "=== Secrets available in workflow: ==="
   echo "IDENTITY: $([ -n "${IDENTITY:-}" ] && echo SET || echo UNSET)"

   # Layer 2: Build script
   echo "=== Env vars in build script: ==="
   printenv IDENTITY >/dev/null 2>&1 && echo "IDENTITY in environment" || echo "IDENTITY not in environment"

   # Layer 3: Signing script
   echo "=== Keychain state: ==="
   security list-keychains
   security find-identity -v

   # Layer 4: Actual signing
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   **Kết quả cho thấy:** tầng nào hỏng (secrets → workflow ✓, workflow → build ✗)

5. **Lần theo dòng dữ liệu**

   **KHI lỗi nằm sâu trong chuỗi lời gọi hàm:**

   Xem `root-cause-tracing.md` trong cùng thư mục để biết đầy đủ kỹ thuật lần ngược.

   **Bản tóm tắt:**
   - Giá trị sai sinh ra từ đâu?
   - Ai đã gọi hàm này với giá trị sai đó?
   - Tiếp tục lần lên cho tới khi thấy nguồn
   - Sửa tại nguồn, không sửa tại chỗ triệu chứng

### Giai đoạn 2: Phân tích khuôn mẫu

**Tìm ra khuôn mẫu trước khi sửa:**

1. **Tìm ví dụ đang chạy đúng**
   - Tìm đoạn mã tương tự đang chạy tốt trong cùng dự án
   - Cái gì giống cái đang hỏng mà lại chạy được?

2. **So với tài liệu tham chiếu**
   - Nếu đang làm theo một mẫu, đọc HẾT bản tham chiếu
   - Không đọc lướt - đọc từng dòng
   - Hiểu trọn mẫu rồi mới áp dụng

3. **Chỉ ra các điểm khác nhau**
   - Bản chạy được và bản hỏng khác nhau chỗ nào?
   - Liệt kê mọi khác biệt, dù nhỏ
   - Đừng mặc định "chỗ đó chắc không ảnh hưởng"

4. **Hiểu các phụ thuộc**
   - Thành phần này cần những thành phần nào khác?
   - Cần thiết lập, cấu hình, môi trường gì?
   - Nó đang ngầm giả định điều gì?

### Giai đoạn 3: Giả thuyết và kiểm chứng

**Theo phương pháp khoa học:**

1. **Đặt MỘT giả thuyết**
   - Nói rõ: "Tôi nghĩ nguyên nhân gốc là X vì Y"
   - Viết nó ra
   - Cụ thể, không mơ hồ

2. **Thử ở mức tối thiểu**
   - Thay đổi NHỎ NHẤT có thể để thử giả thuyết
   - Mỗi lần một biến
   - Không sửa nhiều thứ cùng lúc

3. **Kiểm chứng rồi mới đi tiếp**
   - Được? → Sang Giai đoạn 4
   - Không được? Đặt giả thuyết MỚI
   - KHÔNG chồng thêm bản sửa lên trên

4. **Khi không biết**
   - Nói thẳng "Tôi chưa hiểu X"
   - Đừng tỏ ra là biết
   - Hỏi người khác
   - Tìm hiểu thêm

### Giai đoạn 4: Sửa

**Sửa nguyên nhân gốc, không sửa triệu chứng:**

1. **Tạo một test tái hiện lỗi (đang hỏng)**
   - Cách tái hiện đơn giản nhất
   - Test tự động nếu được
   - Không có framework thì viết một script thử dùng một lần
   - BẮT BUỘC có trước khi sửa
   - Dùng skill `viet-test-truoc` để viết test hỏng cho đúng cách

2. **Sửa một chỗ duy nhất**
   - Nhắm vào đúng nguyên nhân gốc đã tìm ra
   - MỖI lần MỘT thay đổi
   - Không "tiện tay sửa luôn chỗ kia"
   - Không gộp kèm tái cấu trúc

3. **Kiểm chứng bản sửa**
   - Test giờ đã qua?
   - Không làm hỏng test nào khác?
   - Vấn đề thực sự đã hết?
   - Dùng skill `kiem-chung-truoc-khi-xong` trước khi tuyên bố thành công

4. **Nếu sửa không ăn thua**
   - DỪNG LẠI
   - Đếm: đã thử sửa bao nhiêu lần?
   - Nếu < 3: quay về Giai đoạn 1, phân tích lại với thông tin mới
   - **Nếu ≥ 3: DỪNG và đặt câu hỏi về kiến trúc (bước 5 dưới đây)**
   - KHÔNG thử lần sửa thứ 4 khi chưa bàn về kiến trúc

5. **Nếu đã hỏng 3 lần trở lên: xem lại kiến trúc**

   **Dấu hiệu cho thấy vấn đề nằm ở kiến trúc:**
   - Mỗi lần sửa lại lòi ra một trạng thái dùng chung/ràng buộc/vấn đề mới ở chỗ khác
   - Muốn sửa phải "đập đi làm lại cả mảng lớn"
   - Mỗi lần sửa lại sinh triệu chứng mới ở nơi khác

   **DỪNG và đặt câu hỏi từ gốc:**
   - Cách làm này về bản chất có đúng không?
   - Có phải mình đang "cố theo chỉ vì quán tính"?
   - Nên tái cấu trúc kiến trúc hay tiếp tục vá triệu chứng?

   **Bàn với người dùng (người đang làm cùng bạn) trước khi thử sửa thêm**

   Đây KHÔNG phải một giả thuyết sai - đây là kiến trúc sai.

## Cờ đỏ - DỪNG và quay lại quy trình

Nếu bắt gặp mình đang nghĩ:
- "Sửa tạm đã, điều tra sau"
- "Thử đổi X xem có chạy không"
- "Sửa vài chỗ một lượt rồi chạy test"
- "Bỏ qua test, tôi tự kiểm tay"
- "Chắc là do X, để tôi sửa"
- "Chưa hiểu hết nhưng chắc cách này được"
- "Mẫu bảo làm X nhưng tôi sẽ chế khác đi"
- "Đây là các vấn đề chính: [liệt kê cách sửa mà chưa điều tra]"
- Đề xuất giải pháp trước khi lần theo dòng dữ liệu
- **"Thử thêm một lần nữa" (khi đã thử 2 lần trở lên)**
- **Mỗi lần sửa lại lòi ra vấn đề mới ở chỗ khác**

**TẤT CẢ đều có nghĩa: DỪNG. Quay về Giai đoạn 1.**

**Nếu đã hỏng 3 lần trở lên:** xem lại kiến trúc (Giai đoạn 4, bước 5)

## Tín hiệu từ người dùng cho thấy bạn đang làm sai

**Để ý những câu nhắc khéo:**
- "Thế chỗ đó không chạy à?" - Bạn đã giả định mà không kiểm
- "Cái đó có cho mình thấy…?" - Lẽ ra bạn phải gắn thêm bước thu thập bằng chứng
- "Đừng đoán nữa" - Bạn đang đề xuất sửa khi chưa hiểu
- "Nghĩ thật kỹ vào" - Hãy xét lại nền tảng, không chỉ triệu chứng
- "Kẹt rồi à?" (bực bội) - Cách tiếp cận của bạn không hiệu quả

**Khi thấy những câu này:** DỪNG. Quay về Giai đoạn 1.

## Những lý do ngụy biện thường gặp

| Lý do | Thực tế |
|-------|---------|
| "Lỗi đơn giản, không cần quy trình" | Lỗi đơn giản cũng có nguyên nhân gốc. Với lỗi đơn giản, quy trình chạy rất nhanh. |
| "Đang gấp, không có thời gian" | Gỡ lỗi có hệ thống NHANH HƠN thử-sai loay hoay. |
| "Thử cái này trước, điều tra sau" | Lần sửa đầu tiên định hình cả cách làm. Làm đúng ngay từ đầu. |
| "Viết test sau khi thấy sửa được" | Bản sửa không có test sẽ không bền. Test trước mới chứng minh được. |
| "Sửa nhiều chỗ một lúc cho nhanh" | Không biết chỗ nào có tác dụng. Dễ sinh lỗi mới. |
| "Tài liệu dài quá, tôi tự chế lại" | Hiểu nửa vời là chắc chắn có lỗi. Đọc cho hết. |
| "Tôi thấy lỗi rồi, để tôi sửa" | Thấy triệu chứng ≠ hiểu nguyên nhân gốc. |
| "Thử thêm lần nữa" (sau 2+ lần hỏng) | Hỏng 3+ lần = vấn đề kiến trúc. Xem lại cách làm, đừng sửa tiếp. |

## Tra nhanh

| Giai đoạn | Việc chính | Tiêu chí xong |
|-------|---------------|------------------|
| **1. Nguyên nhân gốc** | Đọc lỗi, tái hiện, xem thay đổi, thu bằng chứng | Hiểu CÁI GÌ hỏng và VÌ SAO |
| **2. Khuôn mẫu** | Tìm ví dụ chạy đúng, so sánh | Chỉ ra điểm khác nhau |
| **3. Giả thuyết** | Đặt giả thuyết, thử tối thiểu | Xác nhận, hoặc có giả thuyết mới |
| **4. Sửa** | Viết test, sửa, kiểm chứng | Hết lỗi, test qua |

## Khi quy trình cho thấy "không có nguyên nhân gốc"

Nếu điều tra có hệ thống cho thấy vấn đề thực sự do môi trường, do thời điểm (timing) hoặc do bên ngoài (vd cổng thanh toán, API của Shopee/Zalo chập chờn):

1. Bạn đã đi hết quy trình
2. Ghi lại những gì đã điều tra
3. Xử lý phù hợp (thử lại, timeout, thông báo lỗi rõ ràng)
4. Thêm theo dõi/log để lần sau điều tra tiếp

**Nhưng:** 95% trường hợp "không có nguyên nhân gốc" là do điều tra chưa tới nơi.

## Kỹ thuật hỗ trợ

Các kỹ thuật sau là một phần của gỡ lỗi có hệ thống, nằm trong cùng thư mục (bản gốc tiếng Anh):

- **`root-cause-tracing.md`** - Lần ngược lỗi qua chuỗi lời gọi hàm để tìm điểm khởi phát
- **`defense-in-depth.md`** - Thêm kiểm tra hợp lệ ở nhiều tầng sau khi đã tìm ra nguyên nhân gốc
- **`condition-based-waiting.md`** - Thay các khoảng chờ cố định (sleep) bằng việc chờ theo điều kiện
