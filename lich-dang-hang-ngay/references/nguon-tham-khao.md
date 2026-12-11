# Nguồn tham khảo (khảo sát 11/12/2026)

Trước khi viết, MMOwithAI xem các skill lập lịch nội dung đang được chia sẻ, chỉ để học ý; không chép nội dung.

| Skill / công cụ | Làm gì | Điểm yếu thấy được | Skill này làm khác |
|---|---|---|---|
| blacktwist/social-media-skills `content-calendar-sms` — https://skills.sh/blacktwist/social-media-skills/content-calendar-sms | Lịch theo ngày, nền tảng, trụ nội dung, chủ đề | Ra lịch chủ đề, không ra giờ cụ thể, không soát trần | Ra giờ cụ thể (VN + UTC), soát trần 24 giờ, hạn mức tháng, khoảng cách bài |
| openclaudia/openclaudia-skills `content-calendar` — https://claudeskills.info/skills/openclaudia/openclaudia-skills/content-calendar/ | Lập lịch nội dung marketing | Tiếng Anh, không có file nhập vào công cụ hẹn giờ | Xuất JSON giờ UTC cho API và file .ics cho lịch |
| notque/claude-code-toolkit `content-calendar` — https://skills.sh/notque/claude-code-toolkit/content-calendar | Theo dõi bài từ ý tưởng tới đã đăng trong một file | Quản lý luồng việc, không xếp giờ | Xếp giờ theo mốc cao điểm, phút lệch ngẫu nhiên, xen loại bài |
| jmsktm/claude-settings `Content Calendar Planner` — https://skills.sh/jmsktm/claude-settings/content-calendar-planner | Khung chủ đề, cân loại nội dung | Không có script, không kiểm lịch | Script có seed (chạy lại ra cùng lịch), cảnh báo trùng bài đã làm |

Luật xếp lịch (mốc ~12h/~18h/~20–22h, ưu tiên mốc tối khi ít bài, một bài "đăng ngay" cho bài nóng nhất, hạn chót lên trước, phút
lệch tránh :00/:30, render theo lô 2–3 video, chia hạn mức tháng theo ưu tiên, sổ đã làm) rút ra từ quy trình MMOwithAI tự vận hành
nhiều kênh, đã khái quát cho mọi ngách.

Trần đăng bài theo nền tảng: lấy theo tài liệu API công khai của công cụ đăng đa kênh PostĐaKênh (https://postdakenh.com/docs/api,
mục giới hạn tần suất), đối chiếu với giới hạn Reels của Facebook trong tài liệu Graph API của Meta.
