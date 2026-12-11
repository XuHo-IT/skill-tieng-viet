# Nguồn tham khảo (khảo sát 11/12/2026)

Trước khi viết, MMOwithAI xem các skill so sánh sản phẩm đang được chia sẻ, chỉ để học ý; không chép nội dung.

| Skill / công cụ | Làm gì | Điểm yếu thấy được | Skill này làm khác |
|---|---|---|---|
| Zyte e-commerce compare skill — https://dev.zyte.com/blog/ai-product-comparison-zyte-api-claude-openclaw/ | Lấy giá, tính năng, tình trạng hàng qua Zyte API rồi so | Cần API key trả phí; cào trang bán; không có luật riêng cho Việt Nam | Không cần key; chỉ đọc trang công khai, không cào; có luật số công bố, bảo hành, hàng xách tay |
| Shopping Expert (sundial-org / moltbot) — https://skills.sh/moltbot/skills/shopping-expert | Tìm và so sản phẩm theo ngân sách, sở thích | Không ghi ngày giá, không tách giá theo đơn vị | Giá luôn kèm ngày + nơi bán, tính đ/ml, đ/lít dùng được, đ/ngày dùng |
| Price Compare (Lord1Egypt) — https://www.skillsdirectory.com/skills/lord1egypt-price-compare | Tìm chỗ rẻ nhất, chấm độ tin cậy giá | Tập trung "rẻ nhất", dễ dẫn tới shop đáng ngờ | Giá rẻ bất thường là **dấu hiệu cảnh báo**, kết luận theo nhu cầu |
| Should I Buy (mostafa-drz) — https://www.skillsdirectory.com/skills/mostafa-drz-should-i-buy | Quyết định mua từ link, dùng tự động hoá trình duyệt | Cần điều khiển trình duyệt; dễ đụng đăng nhập/captcha | Không đăng nhập, không vượt captcha; trang không đọc được thì xin ảnh chụp |
| finsilabs/awesome-ecommerce-skills `product-comparison` — https://claudemarketplaces.com/skills/finsilabs/awesome-ecommerce-skills/product-comparison | Dựng bảng so sánh trên trang shop | Dành cho người bán, không phải người mua | Phía người mua: tránh mua hớ, hàng giả |

Quy trình (thứ tự nguồn, giá theo ngày, giá theo đơn vị, ghi chỗ thiếu, kết luận theo nhu cầu) rút ra từ quy trình MMOwithAI tự
làm nội dung so sánh sản phẩm, đã khái quát cho mọi ngành hàng.

Lần chạy thử thật trong `vi-du/` đọc trang công khai ngày 11/12/2026:
- https://www.dienmayxanh.com/noi-chien-khong-dau/philips-hd9200-90
- https://fptshop.com.vn/noi-chien-khong-dau/noi-chien-khong-dau-philips-hd920090-2-4-lit
- https://fptshop.com.vn/noi-chien-khong-dau/noi-chien-khong-dau-xiaomi-mi-air-fryer-3-5-lit
