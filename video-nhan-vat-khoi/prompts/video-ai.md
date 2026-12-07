# (Tùy chọn) Đưa sang AI tạo video: Kling, Hailuo, Seedance, Sora, Runway, Veo

Skill quay video **ngay trên máy**, miễn phí, nên bạn không cần bước này. Nếu muốn ảnh động "thật" hơn cho vài cảnh đinh, hãy lấy một khung hình làm ảnh đầu vào (image-to-video):

```
node scripts/render.mjs du-an/<ten>/story.json --still 12.4 --size 1080
```

Sau đó dán ảnh kèm prompt dưới đây vào công cụ tạo video.

## Prompt khung (thay phần trong ngoặc)

```
Blocky toy-like 3D game character, smooth plastic, rectangular head with a flat printed 2D cartoon face,
rectangular torso, straight block arms and legs, NO fingers (rounded block hands), NO knees or elbows bending
like rubber, stiff toy joints rotating at shoulder and hip only.
Action (ONE action only): [nhân vật làm gì, ví dụ: raises both arms in surprise].
Camera: [slow push-in / static / low angle], vertical 9:16, soft daylight, snowy wooden town background,
shallow depth of field. Keep the face decal flat and unchanged, keep proportions identical to the input image.
```

## Chống "trôi" kiểu dáng

AI video hay làm hỏng nhân vật khối. Đọc kỹ trước khi bấm tạo:

| Lỗi hay gặp | Cách chặn trong prompt |
|---|---|
| Mọc 5 ngón tay người | `rounded block hands, no fingers` |
| Tay chân cong như cao su | `rigid limbs, rotate only at shoulder and hip` |
| Đầu thành khối lập phương kiểu voxel | `rounded rectangular head, flat printed face` |
| Thành đồ chơi lắp ráp có núm | `smooth plastic, no studs, no C-shaped claw hands` |
| Mặt chuyển sang 3D có mũi | `flat 2D face decal, no nose, no 3D facial features` |
| Nhân vật biến dạng vì làm quá nhiều việc | **Một clip, một hành động**, dài 4–5 giây |

## Mẹo

- Clip AI dài 4–5 giây; mỗi câu `say` trong kịch bản tương ứng một clip.
- Giữ nguyên giọng đọc và phụ đề từ skill: chỉ thay hình, rồi ghép lại trên CapCut theo `build/timeline.json` (có sẵn thời điểm bắt đầu và độ dài từng cảnh).
- Không dùng logo, tên game hay nhân vật có bản quyền trong prompt. Hãy tả kiểu dáng ("blocky toy game style") thay vì gọi tên game.
