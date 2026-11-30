---
name: lap-ke-hoach-trien-khai
description: Dùng khi đã có đặc tả (spec) hoặc yêu cầu cho một việc lập trình gồm nhiều bước, TRƯỚC KHI đụng vào mã. Viết kế hoạch triển khai chia thành các nhiệm vụ nhỏ, có file, chữ ký hàm, test và lệnh kiểm chứng cụ thể cho từng bước.
---

# Lập kế hoạch triển khai

## Tổng quan

Viết kế hoạch triển khai cho một lập trình viên chưa từng thấy dự án này hay bản đặc tả này. Giả định họ viết mã chuẩn mực trong ngôn ngữ của dự án khi đã biết chính xác giao diện và chính xác test, và họ sẽ tự chọn hợp lý ở những chỗ kế hoạch để ngỏ. Điều họ KHÔNG thể biết là bạn đã quyết định gì: file nào, tên và chữ ký hàm nào, giá trị nào lấy từ đặc tả, test nào chứng minh từng nhiệm vụ. Hãy ghi những thứ đó ra. Giao cho họ toàn bộ kế hoạch dưới dạng các nhiệm vụ nhỏ vừa miếng. DRY (không lặp). YAGNI (chưa cần thì chưa làm). TDD (test trước). Commit thường xuyên.

**Thông báo khi bắt đầu:** "Mình đang dùng skill lap-ke-hoach-trien-khai để viết kế hoạch triển khai."

**Lưu kế hoạch vào:** `docs/plans/YYYY-MM-DD-<ten-tinh-nang>.md`
- (Nếu người dùng muốn để chỗ khác thì theo người dùng. Tên file dùng ngày dạng năm-tháng-ngày để sắp xếp đúng thứ tự; trong nội dung kế hoạch, ghi ngày theo dd/mm/yyyy cho dễ đọc.)

## Kiểm tra phạm vi

Nếu đặc tả bao gồm nhiều phân hệ độc lập (vd: vừa trang bán hàng, vừa kết nối thanh toán, vừa trang quản trị), đáng lẽ nó đã được tách thành nhiều đặc tả con. Nếu chưa, đề nghị tách thành các kế hoạch riêng — mỗi phân hệ một kế hoạch. Mỗi kế hoạch phải tự tạo ra được phần mềm chạy được, test được.

## Cấu trúc file

Trước khi chia nhiệm vụ, vạch ra file nào sẽ được tạo hoặc sửa và mỗi file chịu trách nhiệm gì. Đây là lúc chốt cách chia nhỏ hệ thống.

- Thiết kế các khối có ranh giới rõ và giao diện được định nghĩa tốt. Mỗi file một trách nhiệm rõ ràng.
- Bạn suy luận tốt nhất về đoạn mã giữ được trọn trong ngữ cảnh, và sửa chính xác hơn khi file tập trung. Ưu tiên file nhỏ, tập trung hơn là file to ôm đồm.
- File nào thay đổi cùng nhau thì để cạnh nhau. Chia theo trách nhiệm, không chia theo tầng kỹ thuật.
- Với dự án có sẵn, theo khuôn mẫu đang dùng. Nếu dự án quen dùng file lớn, đừng tự ý tái cấu trúc — nhưng nếu file bạn đang sửa đã phình quá mức, đưa việc tách file vào kế hoạch là hợp lý.

Cấu trúc này quyết định cách chia nhiệm vụ. Mỗi nhiệm vụ phải tạo ra thay đổi trọn vẹn, có nghĩa khi đứng riêng.

## Định cỡ nhiệm vụ

Một nhiệm vụ là đơn vị nhỏ nhất có vòng test riêng và đáng để một người
review mới nhìn vào. Khi vạch ranh giới nhiệm vụ: gộp các bước chuẩn bị,
cấu hình, dựng khung và viết tài liệu vào nhiệm vụ nào cần chúng;
chỉ tách khi người review có thể từ chối nhiệm vụ này nhưng duyệt nhiệm vụ
bên cạnh một cách có ý nghĩa. Mỗi nhiệm vụ kết thúc bằng một kết quả
test được độc lập.

## Độ mịn của bước

**Mỗi bước là một hành động có kết quả kiểm được:**
- "Viết test đang hỏng" - một bước
- "Chạy để chắc chắn nó hỏng" - một bước
- "Viết mã tối thiểu cho test qua" - một bước
- "Chạy test và chắc chắn chúng qua" - một bước
- "Commit" - một bước

## Phần đầu tài liệu kế hoạch

**Mọi kế hoạch PHẢI bắt đầu bằng phần đầu này:**

```markdown
# Kế hoạch triển khai: [Tên tính năng]

> **Dành cho agent thực thi:** Làm lần lượt từng nhiệm vụ, đánh dấu ô (`- [ ]`) khi xong mỗi bước. Mỗi nhiệm vụ đi theo vòng test trước (skill `viet-test-truoc`) và kiểm chứng trước khi báo xong (skill `kiem-chung-truoc-khi-xong`).

**Mục tiêu:** [Một câu mô tả thứ sẽ được xây]

**Kiến trúc:** [2-3 câu về cách tiếp cận]

**Công nghệ:** [Công nghệ/thư viện chính]

**Đặc tả:** [đường dẫn tới đặc tả/tài liệu thiết kế mà kế hoạch này triển khai — kế hoạch lập luận từ đặc tả, nên đặc tả đi kèm; người thực thi đọc cả hai]

**Ngày lập:** [dd/mm/yyyy]

## Ràng buộc chung

[Các yêu cầu toàn dự án trong đặc tả — phiên bản tối thiểu, giới hạn thư viện,
quy tắc đặt tên và câu chữ, yêu cầu nền tảng — mỗi thứ một dòng, giá trị chính xác
chép nguyên văn từ đặc tả. Yêu cầu của mọi nhiệm vụ mặc nhiên bao gồm phần này.]

## Trọng tâm review

[Năm loại đầu vào hoặc kiểu hỏng mà đặc tả ngụ ý nhưng chưa có test của nhiệm vụ nào
động tới, và dễ làm khổ người dùng phần mềm nhất — mỗi thứ một dòng, gọi tên đầu vào
hoặc điều kiện và hành vi mà một người bình thường sẽ mong đợi, xếp cái dễ xảy ra nhất
lên đầu. Đặc tả là tài liệu tầm nhìn: nó nói phần mềm phải làm gì, không liệt kê hết mọi
thứ phần mềm sẽ gặp, và việc đặc tả im lặng về một đầu vào không có nghĩa là được phép
để đầu vào đó làm sập chương trình (vd: số tiền có dấu chấm ngăn cách "1.250.000",
tên có dấu tiếng Việt, số điện thoại bắt đầu bằng +84). Viết danh sách ở đây, một lần,
khi có đặc tả trước mặt. Sau đó, với mỗi dòng, thêm test ghim nó vào nhiệm vụ sở hữu
đoạn mã đó, theo đúng kiểu bước của nhiệm vụ ấy.]

---
```

## Cấu trúc một nhiệm vụ

````markdown
### Nhiệm vụ N: [Tên thành phần]

**File:**
- Tạo: `exact/path/to/file.py`
- Sửa: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Giao diện:**
- Dùng: [những gì nhiệm vụ này dùng từ nhiệm vụ trước — chữ ký chính xác]
- Tạo ra: [những gì nhiệm vụ sau dựa vào — tên hàm, kiểu tham số và kiểu trả về
  chính xác. Người làm một nhiệm vụ chỉ thấy nhiệm vụ của mình; khối này là cách
  họ biết tên và kiểu mà các nhiệm vụ lân cận dùng.]

- [ ] **Bước 1: Viết test đang hỏng**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Bước 2: Chạy test để xác nhận nó hỏng**

Chạy: `pytest tests/path/test.py::test_name -v`
Mong đợi: FAIL với "function not defined"

- [ ] **Bước 3: Cài đặt `function(input: InputType) -> ResultType` trong `exact/path/to/file.py`**

Một dòng về cách làm khi chữ ký và test còn để ngỏ lựa chọn
(gọi hàm thư viện nào, cấu trúc dữ liệu nào); chỉ đưa khối mã cho
thuật toán mà chữ ký và test không tự quyết định được.

- [ ] **Bước 4: Chạy test để xác nhận nó qua**

Chạy: `pytest tests/path/test.py::test_name -v`
Mong đợi: PASS

- [ ] **Bước 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## Một bước chứa gì

Một bước là đủ khi người làm chỉ có thể viết ra đúng một thứ hợp lý từ nó.
Đó là toàn bộ yêu cầu: không mơ hồ, chứ không phải đầy đủ. Mỗi loại bước
mang đúng thứ giúp nó không mơ hồ, không hơn:

- **Bước test:** tên test và các câu khẳng định, viết thành mã, chứa đúng
  giá trị từ đặc tả.
- **Bước viết mã:** chữ ký chính xác (tên, tham số, kiểu trả về), file chứa nó,
  và các giá trị cụ thể mà đặc tả đã chốt. Người làm tự viết thân hàm. Chỉ đưa
  thân hàm khi đó là thuật toán mà chữ ký và test không quyết định được, hoặc là
  câu chữ chính xác mà đặc tả đã cố định.
- **Bước kiểm chứng:** lệnh cần chạy và đầu ra nghĩa là đã qua.
- **Tham chiếu tới nhiệm vụ khác:** khối Giao diện của nhiệm vụ đó nói phải dùng
  gì; kế hoạch không chép lại mã của nhiệm vụ đó.

Kế hoạch là tập hợp những quyết định người làm không thể tự đưa ra. Kế hoạch
dài hơn cả đoạn mã nó mô tả nghĩa là đã viết luôn mã thay vì lập kế hoạch. Những
dòng không quyết định gì ("TBD", "xử lý các trường hợp biên", "thêm kiểm tra hợp lệ
phù hợp", "viết test cho phần trên", một kiểu hay hàm không nhiệm vụ nào định nghĩa)
là kiểu hỏng ngược lại, và bước tự rà soát sẽ bắt được cả hai.

## Tự rà soát

Viết xong cả kế hoạch, nhìn lại đặc tả bằng con mắt mới và đối chiếu. Đây là danh sách bạn tự chạy — không giao cho agent con.

**1. Độ phủ đặc tả:** Lướt từng mục/yêu cầu trong đặc tả. Có chỉ ra được nhiệm vụ nào thực hiện nó không? Liệt kê chỗ hở.

**2. Soát từng bước:** Mỗi bước phải giúp người làm viết ra đúng một thứ hợp lý, và không bước nào mang nhiều hơn thế: dòng không quyết định gì là chỗ hở, thân hàm mà chữ ký và test đã tự quyết định là chép lại mã. Sửa cả hai.

**3. Nhất quán kiểu:** Kiểu dữ liệu, chữ ký hàm, tên thuộc tính dùng ở nhiệm vụ sau có khớp với định nghĩa ở nhiệm vụ trước không? Hàm tên `clearLayers()` ở Nhiệm vụ 3 nhưng thành `clearFullLayers()` ở Nhiệm vụ 7 là lỗi.

**4. Trọng tâm review:** Với mỗi loại đầu vào hay kiểu hỏng mà đặc tả ngụ ý, có nhiệm vụ nào có test động tới không? Năm cái chưa được phủ mà dễ làm khổ người dùng nhất đưa vào phần Trọng tâm review, và mỗi dòng ở đó được thêm test vào nhiệm vụ sở hữu. Phần trống nghĩa là bạn đã kiểm và không thấy, không phải bạn bỏ qua.

**5. Tỷ lệ:** So độ dài kế hoạch với đặc tả. Kế hoạch dài gấp mấy lần đặc tả là bản chép chương trình, không phải kế hoạch. Nếu khối mã chiếm phần lớn tài liệu, thay thân hàm bằng chữ ký, tên test và câu khẳng định, rồi kiểm lại mỗi bước vẫn không mơ hồ.

Thấy vấn đề thì sửa ngay tại chỗ. Không cần rà lại lần nữa — sửa rồi đi tiếp. Thấy yêu cầu nào trong đặc tả chưa có nhiệm vụ, thêm nhiệm vụ.

## Bàn giao để thực thi

Lưu và tự rà soát xong, gửi đường dẫn kế hoạch cho người dùng đọc. Nếu họ đã nói rõ
muốn thực thi theo cách nào, nhờ họ duyệt kế hoạch và xác nhận nó đúng ý; chờ duyệt
xong rồi mới triển khai theo cách đã chọn. Nếu chưa, nhờ họ duyệt và chọn cách thực thi.

**Khi chưa có cách thực thi:**

**"Đã xong kế hoạch, lưu tại `docs/plans/<ten-file>.md`. Bạn xem giúp nhé. Bạn muốn thực thi theo cách nào?**

- **Giao cho agent con** (nếu công cụ của bạn hỗ trợ agent con, vd Claude Code) - Mỗi nhiệm vụ một agent con mới làm, một agent review mới kiểm trước khi sang nhiệm vụ sau, cuối cùng review cả nhánh. Kỹ nhất; tốn thêm ngữ cảnh cho mỗi nhiệm vụ và mỗi lần review.
- **Tự làm trong phiên này** - Mình tự làm lần lượt mọi nhiệm vụ ngay trong phiên này, cuối cùng nhờ một lượt review mới kiểm cả nhánh (skill `nho-review-code`). Rẻ và nhanh nhất; không có review độc lập cho tới cuối.

**Với kế hoạch này mình đề xuất <một trong hai>, vì <một câu dựa trên kế hoạch: các nhiệm vụ phụ thuộc giao diện của nhau tới mức nào, có bao nhiêu nhiệm vụ, một lỗi lọt ra ngoài sẽ tốn bao nhiêu>. Kế hoạch đã đúng ý bạn chưa, và mình làm theo cách nào?"**

**Khi người dùng đã chọn cách thực thi:**

**"Đã xong kế hoạch, lưu tại `docs/plans/<ten-file>.md`. Bạn xem giúp nhé. Kế hoạch đã đúng ý bạn chưa?"**
