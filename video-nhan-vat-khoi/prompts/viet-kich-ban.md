# Viết kịch bản kể chuyện (storytime) cho video nhân vật khối

## Công thức một video 45–90 giây

1. **Móc câu (câu 1–2, khoảng 3 giây đầu):** nêu điều lạ, con số, hoặc lời hứa sẽ có twist. Ví dụ: "Ở thị trấn của tôi, mùa đông kéo dài suốt bốn tháng."
2. **Bối cảnh (2–4 câu):** ai, ở đâu, mọi thứ bình thường ra sao.
3. **Biến cố (1–2 câu):** một câu nói hoặc sự việc đảo lộn mọi thứ. Đặt chữ 3D `word` vào đây.
4. **Leo thang (4–8 câu):** từng bước nhân vật xử lý. Mỗi câu một hành động, đổi cảnh liên tục.
5. **Twist / cao trào (1–2 câu):** kết quả bất ngờ hoặc cảm động.
6. **Câu chốt hài hoặc ấm (1 câu).**
7. **Câu hỏi cho người xem (1 câu, thêm `"pause": 0.6`):** "Bạn có tin không?", "Bạn chọn số mấy?".

## Quy tắc câu chữ

- Mỗi câu `say` **5–14 chữ**, đọc mất 1,5–3,5 giây, và chỉ **một ý**. Câu dài thì tách đôi, hoặc dùng `cuts` để đổi góc máy giữa câu.
- Viết như **nói chuyện**: "Rồi bố quay sang, nói một câu mà tôi nhớ mãi." Tránh văn viết như "Sau đó, người cha của tôi đã…".
- Có dấu phẩy và dấu chấm đúng chỗ. Giọng đọc ngắt nghỉ theo dấu, và phụ đề cũng ngắt theo dấu.
- Viết số bằng chữ trong `say` ("mười lăm phút"); chữ 3D thì dùng số cho gọn ("15 PHÚT").
- Thoại trích dẫn để nguyên trong câu, kèm `"talk": true` cho người nói.
- **Từ khóa** (2–4 lần trong cả video) đưa vào `word` để bật chữ 3D, và vào `em` để tô đỏ phụ đề.

## Quy tắc hình ảnh

- **Đổi cảnh mỗi câu.** Không để hai câu liền nhau cùng một góc máy.
- Nhịp gợi ý: toàn cảnh → trung → cận mặt → đám đông → cận phản ứng…
- Có ít nhất một cảnh `crowd` (đám đông 30–80 người). Đám đông làm video trông "đông vui" giống game thật.
- Cảm xúc đặt ở **mặt** (`face`) và **động tác** (`do`): bất ngờ thì `ngac-nhien` + `fx: ["lac"]`, buồn thì `ngoi-buon` + `buon`.
- Dùng `time: "chieu"` / `"toi"` để đánh dấu thời gian trôi; đêm có đèn cửa sổ sáng và đống lửa.

## Prompt nhờ AI viết kịch bản

Dán vào Claude / ChatGPT, thay phần trong ngoặc:

```
Bạn là biên kịch video ngắn "storytime" kiểu nhân vật game khối, kể ngôi thứ nhất, tiếng Việt đời thường.
Viết kịch bản 18–24 câu về: [ý tưởng].
Theo công thức: móc câu 3 giây → bối cảnh → biến cố → leo thang → twist → câu chốt → câu hỏi cho người xem.
Mỗi câu 5–14 chữ, một ý, có dấu câu. Đánh dấu 3–4 TỪ KHÓA viết hoa để làm chữ 3D.
Với mỗi câu, gợi ý: bối cảnh (lang-tuyet, quang-truong, dong-lua, trong-nha, cua-nha, lop-hoc, hanh-lang, vuot-may),
góc máy (can-mat, trung, goc-thap, doi-dien, toan-canh, tu-tren, qua-dam-dong, nghieng, xoay),
nhân vật + động tác + nét mặt, có đám đông không.
Xuất ra đúng định dạng story.json theo tài liệu docs/tham-chieu.md.
```

Nếu dùng Claude Code với skill này, chỉ cần nói: *"Làm video kể chuyện về [ý tưởng], dài khoảng 1 phút"*. Skill tự viết `story.json`, kiểm tra ảnh soát cảnh rồi quay.

## 24 ý tưởng có sẵn

1. Năm đầu tiên thị trấn có điện, cả làng thức tới sáng.
2. Ông hàng xóm khó tính hóa ra là người gửi quà Tết giấu tên.
3. Tôi lỡ làm vỡ tượng tuyết của cả thị trấn.
4. Cuộc thi xúc tuyết, và người thắng là bà cụ 80 tuổi.
5. Ngày cô giáo cho cả lớp được điểm 10.
6. Thằng bạn cùng bàn không bao giờ học bài nhưng luôn điểm cao.
7. Khách sạn có phòng số 50 không ai dám ở.
8. Tôi nhận việc trực đêm ở hành lang tầng 5.
9. Thử thách bảy bục trên mây, ai rơi phải khao cả lớp.
10. Đứa em lần đầu thắng tôi trong trò nhảy bục.
11. Ông thị trưởng hủy lễ hội, và lý do thật đằng sau.
12. Cả thị trấn góp tiền mua cho bác bảo vệ một chiếc xe.
13. Bố tôi giả làm ông già tuyết, và bị lộ vì một chi tiết.
14. Tôi bán bánh mì giữa trời tuyết, ngày đầu chỉ được một ổ.
15. Chú chó lạc theo tôi về nhà và đổi cả mùa đông.
16. Cuộc gọi lúc 3 giờ sáng từ phòng không có người.
17. Ngày tôi được bầu làm lớp trưởng chỉ với một phiếu.
18. Bữa cơm tất niên không có ai về, trừ một người.
19. Lá thư viết cho chính mình 10 năm trước.
20. Người lạ trả tiền cho cả hàng người phía sau.
21. Tôi giấu bài kiểm tra điểm kém, và mẹ tìm ra theo cách không ngờ.
22. Tôi thua trò đóng băng vì cười đúng lúc.
23. Thị trấn mất điện đúng đêm giao thừa.
24. Cái cây thông cũ ai cũng chê, năm nay lại đẹp nhất.
