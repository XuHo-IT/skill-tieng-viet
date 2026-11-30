---
name: viet-test-truoc
description: Dùng khi chuẩn bị viết mã cho một tính năng mới hoặc sửa một lỗi, TRƯỚC KHI viết mã thật. Áp dụng phát triển hướng kiểm thử (TDD) - viết test trước, xem nó hỏng, rồi viết mã tối thiểu cho test qua.
---

# Viết test trước (TDD - Test-Driven Development)

## Tổng quan

Viết test trước. Xem nó hỏng. Viết mã tối thiểu để nó qua.

**Nguyên tắc cốt lõi:** Nếu chưa tận mắt thấy test hỏng, bạn không biết nó có kiểm đúng thứ cần kiểm hay không.

**Lách câu chữ của luật cũng là làm trái tinh thần của luật.**

## Khi nào dùng

**Luôn luôn:**
- Tính năng mới
- Sửa lỗi
- Tái cấu trúc (refactor)
- Thay đổi hành vi

**Ngoại lệ (hỏi người dùng trước):**
- Bản thử nghiệm làm xong bỏ
- Mã sinh tự động
- File cấu hình

Đang nghĩ "lần này bỏ qua TDD thôi"? Dừng lại. Đó là ngụy biện.

## Luật thép

```
KHÔNG CÓ MÃ THẬT NÀO KHI CHƯA CÓ MỘT TEST ĐANG HỎNG
```

Lỡ viết mã trước test? Xoá nó đi. Làm lại từ đầu.

**Không ngoại lệ:**
- Không giữ lại "để tham khảo"
- Không "chỉnh lại cho khớp" trong lúc viết test
- Không nhìn vào nó
- Xoá là xoá

Viết lại từ đầu dựa trên test. Hết.

## Đỏ - Xanh - Dọn dẹp (Red-Green-Refactor)

```dot
digraph tdd_cycle {
    rankdir=LR;
    red [label="RED\nWrite failing test", shape=box, style=filled, fillcolor="#ffcccc"];
    verify_red [label="Verify fails\ncorrectly", shape=diamond];
    green [label="GREEN\nMinimal code", shape=box, style=filled, fillcolor="#ccffcc"];
    verify_green [label="Verify passes\nAll green", shape=diamond];
    refactor [label="REFACTOR\nClean up", shape=box, style=filled, fillcolor="#ccccff"];
    next [label="Next", shape=ellipse];

    red -> verify_red;
    verify_red -> green [label="yes"];
    verify_red -> red [label="wrong\nfailure"];
    green -> verify_green;
    verify_green -> refactor [label="yes"];
    verify_green -> green [label="no"];
    refactor -> verify_green [label="stay\ngreen"];
    verify_green -> next;
    next -> red;
}
```
(Vòng lặp: ĐỎ - viết test hỏng → kiểm tra hỏng đúng lý do → XANH - mã tối thiểu → kiểm tra tất cả đều qua → DỌN DẸP - giữ nguyên màu xanh → sang test tiếp theo.)

### ĐỎ - Viết test đang hỏng

Viết một test tối thiểu cho thấy điều gì phải xảy ra.

<Good>
```typescript
test('retries failed operations 3 times', async () => {
  let attempts = 0;
  const operation = () => {
    attempts++;
    if (attempts < 3) throw new Error('fail');
    return 'success';
  };

  const result = await retryOperation(operation);

  expect(result).toBe('success');
  expect(attempts).toBe(3);
});
```
Tên rõ ràng, kiểm hành vi thật, chỉ một việc
</Good>

<Bad>
```typescript
test('retry works', async () => {
  const mock = jest.fn()
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce('success');
  await retryOperation(mock);
  expect(mock).toHaveBeenCalledTimes(3);
});
```
Tên mơ hồ, kiểm cái mock chứ không kiểm mã
</Bad>

**Yêu cầu:**
- Một hành vi
- Tên rõ ràng
- Mã thật (không dùng mock trừ khi bắt buộc)

### Kiểm tra ĐỎ - Xem nó hỏng

**BẮT BUỘC. Không bao giờ bỏ qua.**

```bash
npm test path/to/test.test.ts
```

Xác nhận:
- Test hỏng (fail), không phải báo lỗi (error)
- Thông báo hỏng đúng như dự kiến
- Hỏng vì thiếu tính năng (không phải vì gõ sai)

**Test qua luôn?** Bạn đang kiểm một hành vi đã có sẵn. Sửa test.

**Test báo lỗi?** Sửa lỗi, chạy lại cho tới khi nó hỏng đúng cách.

### XANH - Mã tối thiểu

Viết mã đơn giản nhất để test qua.

<Good>
```typescript
async function retryOperation<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === 2) throw e;
    }
  }
  throw new Error('unreachable');
}
```
Vừa đủ để qua
</Good>

<Bad>
```typescript
async function retryOperation<T>(
  fn: () => Promise<T>,
  options?: {
    maxRetries?: number;
    backoff?: 'linear' | 'exponential';
    onRetry?: (attempt: number) => void;
  }
): Promise<T> {
  // YAGNI
}
```
Làm quá tay (YAGNI - chưa cần thì đừng làm)
</Bad>

Không thêm tính năng, không tái cấu trúc mã khác, không "cải tiến" vượt quá yêu cầu của test.

### Kiểm tra XANH - Xem nó qua

**BẮT BUỘC.**

```bash
npm test path/to/test.test.ts
```

Xác nhận:
- Test qua
- Các test khác vẫn qua
- Đầu ra sạch (không lỗi, không cảnh báo)

**Test hỏng?** Sửa mã, không sửa test.

**Test khác hỏng?** Sửa ngay.

**"Test khác" là cả bộ test của dự án, không chỉ file của bạn.** Một
lần chạy xanh cho test bạn vừa viết chưa phải là cả bộ test xanh. Trước khi
coi thay đổi là xong, chạy lệnh test của dự án (`pytest` trơn,
`npm test`, `cargo test` — dự án dùng gì thì chạy đó) kể cả khi nhiệm vụ
chỉ nhắc tới một file test. Phạm vi nhiệm vụ giới hạn thứ bạn giao,
không giới hạn việc kiểm chứng. Bất kỳ lỗi nào lần chạy đó cho thấy —
kể cả lỗi không phải do bạn gây ra — phải được nêu tên trong báo cáo;
một test đỏ bạn thấy trôi qua mà không nhắc tới là báo cáo sai vì bỏ sót.

### DỌN DẸP - Làm gọn

Chỉ làm sau khi đã xanh:
- Bỏ trùng lặp
- Đặt tên tốt hơn
- Tách hàm phụ trợ

Giữ test luôn xanh. Không thêm hành vi.

### Lặp lại

Test hỏng tiếp theo cho tính năng tiếp theo.

## Test tốt

| Tiêu chí | Tốt | Xấu |
|---------|------|-----|
| **Tối thiểu** | Một việc. Tên có chữ "và"? Tách ra. | `test('validates email and domain and whitespace')` |
| **Rõ ràng** | Tên mô tả hành vi | `test('test1')` |
| **Thể hiện ý định** | Cho thấy API mong muốn | Che mất việc mã cần làm |

Khi viết hoặc sửa bất kỳ test nào, đọc [writing-good-tests.md](writing-good-tests.md) (bản gốc tiếng Anh) để nắm các luật giữ test trung thực:
- Gọi tên thay đổi trong mã thật sẽ làm test hỏng — trước khi viết test
- Khẳng định (assert) trên hành vi thật, không bao giờ trên hành vi của mock
- Mã chỉ dùng cho test để trong tiện ích test, không nhét vào lớp của mã thật
- Hiểu tác dụng phụ của một phụ thuộc trước khi mock nó

## Những lý do ngụy biện thường gặp

| Lý do | Thực tế |
|--------|---------|
| "Đơn giản quá, cần gì test" | Mã đơn giản vẫn hỏng. Viết test mất 30 giây. |
| "Test sau cũng được" | Test viết sau qua ngay lập tức — tức là chẳng chứng minh gì. Có thể kiểm sai thứ, kiểm cách cài đặt thay vì hành vi, hoặc sót trường hợp biên bạn đã quên. Bạn chưa từng thấy nó hỏng nên chưa chứng minh được nó bắt được lỗi. Viết test trước buộc phải có lần hỏng đó. |
| "Test sau cũng đạt cùng mục tiêu (quan trọng là tinh thần)" | Test viết sau trả lời "mã này làm gì?"; test viết trước trả lời "mã này phải làm gì?". Test viết sau bị mã đã viết dẫn dắt — bạn kiểm những trường hợp bạn nhớ, không phải những trường hợp lẽ ra bạn sẽ phát hiện. Có độ phủ mà không có bằng chứng test hoạt động. |
| "Đã test tay rồi" | Test tay là tuỳ hứng: không có ghi chép đã kiểm gì, không chạy lại được khi mã thay đổi, dễ quên trường hợp khi bị gấp. "Tôi thử thì chạy" ≠ đầy đủ. Test tự động chạy giống hệt nhau mỗi lần. |
| "Xoá mấy tiếng làm thì phí" | Ngụy biện chi phí chìm — thời gian đó đằng nào cũng đã tiêu. Lựa chọn thật: viết lại theo TDD (tin cậy cao) hay giữ lại rồi gắn test sau (tin cậy thấp, dễ có lỗi). Giữ mã mình không tin được mới là phí. |
| "Giữ làm tham khảo, viết test trước" | Bạn sẽ chỉnh nó cho khớp. Thế là test sau. Xoá là xoá. |
| "Cần khám phá trước đã" | Được. Khám phá xong thì bỏ đi, bắt đầu bằng TDD. |
| "Khó test = thiết kế chưa rõ" | Hãy nghe test. Khó test = khó dùng. |
| "TDD làm tôi chậm" | TDD CHÍNH LÀ con đường thực tế: bắt lỗi trước khi commit, ngăn lỗi cũ quay lại, cho phép tái cấu trúc không sợ. Đường tắt "thực dụng" nghĩa là gỡ lỗi trên production — chậm hơn, không nhanh hơn. |
| "Test tay nhanh hơn" | Test tay không chứng minh được trường hợp biên. Mỗi lần sửa lại phải test lại. |
| "Mã cũ chưa có test" | Bạn đang cải thiện nó. Thêm test cho mã cũ. |

## Cờ đỏ - DỪNG và làm lại từ đầu

- Mã có trước test
- Test viết sau khi cài đặt
- Test qua ngay lập tức
- Không giải thích được vì sao test hỏng
- Test được thêm "sau"
- Tự bào chữa "chỉ lần này thôi"
- "Tôi test tay rồi"
- "Test sau cũng cùng mục đích"
- "Quan trọng là tinh thần chứ không phải nghi thức"
- "Giữ làm tham khảo" hoặc "chỉnh lại mã có sẵn"
- "Đã mất X tiếng rồi, xoá thì phí"
- "TDD giáo điều quá, tôi thực dụng thôi"
- "Trường hợp này khác vì…"

**Tất cả đều có nghĩa: Xoá mã. Làm lại bằng TDD.**

## Ví dụ: sửa lỗi

**Lỗi:** Form đăng ký đơn hàng chấp nhận email rỗng

**ĐỎ**
```typescript
test('rejects empty email', async () => {
  const result = await submitForm({ email: '' });
  expect(result.error).toBe('Vui lòng nhập email');
});
```

**Kiểm tra ĐỎ**
```bash
$ npm test
FAIL: expected 'Vui lòng nhập email', got undefined
```

**XANH**
```typescript
function submitForm(data: FormData) {
  if (!data.email?.trim()) {
    return { error: 'Vui lòng nhập email' };
  }
  // ...
}
```

**Kiểm tra XANH**
```bash
$ npm test
PASS
```

**DỌN DẸP**
Nếu cần, tách phần kiểm tra hợp lệ dùng chung cho nhiều trường (email, số điện thoại, địa chỉ giao hàng).

## Danh sách kiểm tra

Trước khi đánh dấu xong việc:

- [ ] Mỗi hàm/phương thức mới đều có test
- [ ] Đã xem từng test hỏng trước khi cài đặt
- [ ] Mỗi test hỏng đúng lý do dự kiến (thiếu tính năng, không phải gõ sai)
- [ ] Viết mã tối thiểu để từng test qua
- [ ] Tất cả test đều qua
- [ ] Đầu ra sạch (không lỗi, không cảnh báo)
- [ ] Test dùng mã thật (chỉ mock khi bắt buộc)
- [ ] Đã phủ trường hợp biên và lỗi

Không tick được hết? Bạn đã bỏ qua TDD. Làm lại.

## Khi bị kẹt

| Vấn đề | Cách xử lý |
|---------|----------|
| Không biết test thế nào | Viết API mình mong muốn. Viết câu khẳng định trước. Hỏi người dùng. |
| Test quá phức tạp | Thiết kế quá phức tạp. Đơn giản hoá giao diện hàm. |
| Phải mock mọi thứ | Mã dính chặt quá. Dùng tiêm phụ thuộc (dependency injection). |
| Phần chuẩn bị test quá dài | Tách hàm phụ trợ. Vẫn phức tạp? Đơn giản hoá thiết kế. |

## Kết hợp với gỡ lỗi

Tìm thấy lỗi? Viết một test hỏng tái hiện nó. Đi theo vòng TDD. Test chứng minh bản sửa và ngăn lỗi quay lại. (Xem thêm skill `go-loi-co-he-thong`.)

Không bao giờ sửa lỗi mà không có test.

## Luật cuối cùng

```
Mã thật → đã có test và test đó đã hỏng trước
Ngược lại → không phải TDD
```

Không có ngoại lệ nếu người dùng chưa cho phép.
