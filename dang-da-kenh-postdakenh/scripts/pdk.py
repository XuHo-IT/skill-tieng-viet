"""Đăng / hẹn giờ bài lên nhiều mạng xã hội qua Public API của PostĐaKênh (chỉ dùng thư viện chuẩn Python).

    python pdk.py kenh                                   # liệt kê kênh đã kết nối (id, nền tảng, tên, trạng thái)
    python pdk.py tai-len <file>                         # tải một file lên, in upload_id
    python pdk.py dang --plan plan.json                  # KIỂM + IN payload, KHÔNG đăng (chạy thử)
    python pdk.py dang --plan plan.json --that           # kiểm, tải media lên, tạo bài thật
    python pdk.py trang-thai <post_id>                   # trạng thái từng kênh của một bài

API key: biến môi trường POSTDAKENH_API_KEY, hoặc --env <file .env> có dòng POSTDAKENH_API_KEY=... (hoặc API_KEY=...).
Script không bao giờ in key, không ghi key ra file. Giờ trong plan là giờ Việt Nam (UTC+7), script tự đổi sang UTC.
Mã thoát: 0 ổn, 1 có lỗi kiểm tra / bài lỗi, 2 lỗi đầu vào / mạng / API.
"""
import argparse
import json
import mimetypes
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

BASE = os.environ.get("POSTDAKENH_BASE", "https://api.postdakenh.com/v1/public")
VN = timezone(timedelta(hours=7))
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
VID_EXT = {".mp4", ".mov", ".webm", ".m4v"}
GOI_Y = {
    "INVALID_API_KEY": "API key sai hoặc đã bị thu hồi. Lấy key mới trong PostĐaKênh: Cài đặt → Dự án → API Key.",
    "ERR_NO_ACTIVE_SUBSCRIPTION": "Gói PostĐaKênh chưa kích hoạt hoặc đã hết hạn.",
    "ERR_META_POST_LIMIT_REACHED": "Hết lượt bài Meta (Facebook/Instagram/Threads) của gói trong tháng.",
    "ERR_META_COMMENT_LIMIT_REACHED": "Hết lượt comment đầu của gói trong tháng.",
    "ERR_TRIAL_POST_LIMIT_REACHED": "Hết số bài của gói dùng thử.",
    "ERR_MEDIA_STORAGE_LIMIT_REACHED": "Hết dung lượng kho media: xoá media của các bài đã đăng xong (GET /media, DELETE /media/:id) rồi thử lại.",
    "ERR_CHANNEL_NOT_FOUND": "channel_id không thuộc workspace của key: chạy `pdk.py kenh` để lấy đúng id.",
    "ERR_CHANNEL_NEEDS_RECONNECT": "Kênh cần kết nối lại trong app PostĐaKênh (API không tự sửa được).",
    "ERR_SCHEDULE_INVALID": "Giờ hẹn sai định dạng hoặc đã qua.",
    "ERR_RATE_LIMIT_EXCEEDED": "Gọi API quá nhanh: chờ vài giây rồi thử lại.",
    "ERR_PLATFORM_UNAVAILABLE": "Nền tảng đang lỗi tạm thời: thử lại sau.",
}


def loi(msg, code=2):
    print("LỖI: " + msg, file=sys.stderr)
    sys.exit(code)


# ------------------------------------------------------------------ key + HTTP

def doc_key(env_file):
    key = os.environ.get("POSTDAKENH_API_KEY", "").strip()
    if env_file:
        p = Path(env_file)
        if not p.exists():
            loi(f"không thấy file {p}")
        vals = {}
        for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
            line = line.strip()
            if "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                vals[k.strip()] = v.strip().strip('"').strip("'")
        key = vals.get("POSTDAKENH_API_KEY") or vals.get("API_KEY") or key
    if not key:
        loi("chưa có API key. Đặt biến môi trường POSTDAKENH_API_KEY, hoặc chạy kèm --env <file .env> có dòng "
            "POSTDAKENH_API_KEY=... Key lấy trong PostĐaKênh: Cài đặt → Dự án → API Key.")
    return key


def goi(method, path, key, body=None, timeout=60):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Authorization", f"Bearer {key}")
    req.add_header("Accept", "application/json")
    req.add_header("User-Agent", "pdk-skill/1.0")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            raw = r.read().decode("utf-8", "replace")
            return r.status, (json.loads(raw) if raw.strip() else {})
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            err = json.loads(raw)
        except ValueError:
            err = {"message": raw[:300]}
        if e.headers.get("x-deny-reason") == "host_not_allowed":
            loi("mạng của agent chặn api.postdakenh.com (x-deny-reason: host_not_allowed). Thêm domain này vào danh sách "
                "được phép gọi ra trong cài đặt của agent rồi thử lại.")
        st = err.get("status") or err.get("code") or ""
        hint = GOI_Y.get(st, "")
        loi(f"API trả {e.code} {st}: {err.get('message', '')} {json.dumps(err.get('details'), ensure_ascii=False) if err.get('details') else ''}"
            + (f"\n  → {hint}" if hint else ""))
    except urllib.error.URLError as e:
        loi(f"không kết nối được {BASE}: {e.reason}. Kiểm tra mạng, hoặc agent có đang chặn domain api.postdakenh.com không.")


# ------------------------------------------------------------------ media

def loai_media(p):
    ext = Path(p).suffix.lower()
    if ext in IMG_EXT:
        return "image"
    if ext in VID_EXT:
        return "video"
    return None


def thoi_luong(p):
    if not shutil.which("ffprobe"):
        return None
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None


def tai_len(path, key):
    p = Path(path)
    if not p.exists():
        loi(f"không thấy file {p}")
    kind = loai_media(p)
    if not kind:
        loi(f"{p.name}: chỉ nhận ảnh ({', '.join(sorted(IMG_EXT))}) hoặc video ({', '.join(sorted(VID_EXT))})")
    ctype = mimetypes.guess_type(p.name)[0] or ("video/mp4" if kind == "video" else "image/jpeg")
    _, res = goi("POST", "/uploads", key, {"type": kind, "file_name": p.name, "content_type": ctype,
                                           "file_size": p.stat().st_size})
    up = res.get("upload") or {}
    if not res.get("upload_id") or not up.get("url"):
        loi(f"phản hồi /uploads thiếu upload_id hoặc url: {json.dumps(res, ensure_ascii=False)[:300]}")
    req = urllib.request.Request(up["url"], data=p.read_bytes(), method=up.get("method", "PUT"))
    for k, v in (up.get("headers") or {"Content-Type": ctype}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            if r.status >= 300:
                loi(f"tải {p.name} lên thất bại: HTTP {r.status}")
    except urllib.error.HTTPError as e:
        loi(f"tải {p.name} lên thất bại: HTTP {e.code}. URL ký sẵn có thể đã hết hạn — chạy lại.")
    print(f"Đã tải {p.name} → upload_id {res['upload_id']}")
    return res["upload_id"]


# ------------------------------------------------------------------ kiểm plan

def doi_gio(luc):
    """'ngay' → đăng ngay; 'YYYY-MM-DD HH:MM' giờ VN → (dt VN, chuỗi UTC RFC3339)."""
    if not luc or str(luc).lower() in ("ngay", "now"):
        return None, None
    try:
        dt = datetime.strptime(str(luc).strip(), "%Y-%m-%d %H:%M").replace(tzinfo=VN)
    except ValueError:
        loi(f"giờ '{luc}' sai định dạng, cần 'YYYY-MM-DD HH:MM' (giờ Việt Nam) hoặc 'ngay'")
    return dt, dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def kiem_bai(bai, goc, bay_gio):
    """Trả về (lỗi, cảnh báo). Lỗi chặn đăng thật; cảnh báo chỉ nhắc."""
    errs, warns = [], []
    files = [goc / m for m in bai.get("media", [])]
    kinds = []
    for f in files:
        if not f.exists():
            errs.append(f"không thấy file media {f.name}")
        k = loai_media(f)
        if not k:
            errs.append(f"{f.name}: định dạng không hỗ trợ")
        kinds.append(k)
    n_img, n_vid = kinds.count("image"), kinds.count("video")
    dur = bai.get("thoi_luong_giay")
    if dur is None and n_vid == 1 and files[kinds.index("video")].exists():
        dur = thoi_luong(files[kinds.index("video")])
    loai = bai.get("loai", "post")
    dt, _ = doi_gio(bai.get("luc"))
    if dt and dt <= bay_gio:
        errs.append(f"giờ hẹn {dt:%d/%m %H:%M} (giờ VN) đã qua")
    if n_img and n_vid:
        warns.append("bài trộn ảnh và video: Facebook, TikTok, Threads không nhận trộn")
    for k in bai.get("kenh", []):
        nt = k.get("nen_tang", "").lower()
        o = k.get("options", {}) or {}
        tag = f"[{nt or '?'} {k.get('channel_id', '?')}]"
        if "channel_id" not in k:
            errs.append(f"{tag} thiếu channel_id (lấy bằng `pdk.py kenh`)")
        if k.get("first_comments") and nt not in ("facebook", "instagram", "youtube", "linkedin"):
            errs.append(f"{tag} comment đầu chỉ chạy trên Facebook, Instagram, YouTube, LinkedIn")
        if len(k.get("first_comments") or []) > 1:
            errs.append(f"{tag} chỉ được 1 comment đầu")
        if nt == "tiktok":
            mode = o.get("post_mode", "DIRECT_POST")
            if n_img:
                if any(f.suffix.lower() == ".png" for f in files):
                    errs.append(f"{tag} TikTok chế độ ảnh không nhận PNG — đổi sang JPEG/WebP")
                if n_img > 20:
                    errs.append(f"{tag} TikTok chế độ ảnh tối đa 20 ảnh")
                if not o.get("auto_add_music"):
                    warns.append(f"{tag} bài ảnh TikTok chưa có auto_add_music: true → lên không có nhạc")
                if len(o.get("title", "")) > 90:
                    errs.append(f"{tag} tiêu đề bài ảnh TikTok tối đa 90 ký tự (đang {len(o['title'])})")
            elif len(o.get("title", "")) > 2200:
                errs.append(f"{tag} tiêu đề video TikTok tối đa 2200 ký tự")
            if mode == "DIRECT_POST" and o.get("privacy_level", "SELF_ONLY") != "PUBLIC_TO_EVERYONE":
                warns.append(f"{tag} privacy_level = {o.get('privacy_level', 'SELF_ONLY (mặc định)')} → bài chỉ "
                             "một nhóm/chỉ mình bạn xem; muốn công khai đặt PUBLIC_TO_EVERYONE")
            if mode == "MEDIA_UPLOAD" and n_vid:
                warns.append(f"{tag} MEDIA_UPLOAD gửi video vào hộp thư TikTok KHÔNG kèm caption — in sẵn caption để "
                             "người dùng dán trong app")
            if bai.get("co_tieng") is False and mode == "DIRECT_POST" and n_vid:
                warns.append(f"{tag} video không có tiếng: cân nhắc MEDIA_UPLOAD để tự chọn nhạc trong app")
        elif nt == "youtube":
            if n_vid != 1 or n_img:
                errs.append(f"{tag} YouTube cần đúng 1 video")
            t = o.get("title", "")
            if not t:
                errs.append(f"{tag} YouTube bắt buộc có title")
            elif len(t) > 100:
                errs.append(f"{tag} title YouTube tối đa 100 ký tự (đang {len(t)})")
            if len(o.get("description", "")) > 5000:
                errs.append(f"{tag} mô tả YouTube tối đa 5000 ký tự")
            if o.get("privacy_status", "private") != "public":
                warns.append(f"{tag} privacy_status = {o.get('privacy_status', 'private (mặc định)')} → video không công khai")
            if loai == "short" and dur and dur > 180:
                errs.append(f"{tag} Shorts tối đa 180 giây (video dài {dur:.0f} s)")
        elif nt == "facebook":
            fmt = o.get("video_format", "FEED")
            if n_vid and dur and dur > 90 and (loai == "short" or fmt == "REELS"):
                errs.append(f"{tag} video {dur:.0f} s dài hơn 90 s nên không lên Reels được — dùng loai 'post' + video_format FEED")
            if n_vid and dur is None and (loai == "short" or fmt == "REELS"):
                warns.append(f"{tag} không đo được thời lượng video (thiếu ffprobe?) — Reels chỉ nhận 3–90 s")
            if n_img > 10:
                errs.append(f"{tag} Facebook tối đa 10 ảnh")
        elif nt == "instagram":
            if not files:
                errs.append(f"{tag} Instagram bắt buộc có ảnh hoặc video")
            cap = o.get("caption", "")
            if len(cap) > 2000:
                errs.append(f"{tag} caption Instagram qua API tối đa 2000 ký tự (đang {len(cap)})")
            if cap.count("#") > 5:
                warns.append(f"{tag} caption Instagram có {cap.count('#')} hashtag — Instagram chỉ cho tối đa 5")
            if len(files) > 10:
                errs.append(f"{tag} carousel Instagram tối đa 10")
        elif nt == "threads":
            text = o.get("text", "")
            b = len(text.encode("utf-8"))
            if b > 500:
                errs.append(f"{tag} text Threads {b} byte UTF-8 > 500 (tiếng Việt có dấu tốn 2–3 byte/ký tự)")
            tt = o.get("topic_tag")
            if tt and n_vid:
                errs.append(f"{tag} bài VIDEO kèm topic_tag hay lỗi khi đăng — bỏ topic_tag cho bài video")
            if tt and (len(tt) > 50 or "." in tt or "&" in tt):
                errs.append(f"{tag} topic_tag tối đa 50 ký tự, không chứa '.' hoặc '&'")
            if len(files) > 20:
                errs.append(f"{tag} Threads tối đa 20 file")
        elif nt:
            pass
        else:
            warns.append(f"{tag} chưa ghi nen_tang nên không kiểm được luật riêng")
    return errs, warns


def payload(bai, uploads):
    _, utc = doi_gio(bai.get("luc"))
    body = {"type": bai.get("loai", "post"),
            "caption": bai.get("mo_ta") or "(bài đăng qua pdk.py)",
            "channels": []}
    if uploads:
        body["media"] = [{"upload_id": u} for u in uploads]
    for k in bai.get("kenh", []):
        ch = {"channel_id": k.get("channel_id"), "options": k.get("options", {}) or {}}
        if k.get("first_comments"):
            ch["first_comments"] = k["first_comments"]
        body["channels"].append(ch)
    body["schedule"] = {"type": "SCHEDULED", "scheduled_at": utc} if utc else {"type": "PUBLISH_NOW"}
    return body


# ------------------------------------------------------------------ lệnh

def cmd_kenh(a):
    key = doc_key(a.env)
    _, res = goi("GET", "/channels", key)
    rows = res.get("data", [])
    print(f"{len(rows)} kênh:")
    for c in rows:
        flag = "" if c.get("status") == "connected" else "  ← cần kết nối lại trong app"
        print(f"  {c.get('id'):>6}  {c.get('platform', ''):<10} {c.get('display_name', '')}  [{c.get('status')}]{flag}")


def cmd_tai_len(a):
    tai_len(a.file, doc_key(a.env))


def doc_plan(path):
    p = Path(path)
    if not p.exists():
        loi(f"không thấy file {p}")
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
    except ValueError as e:
        loi(f"{p} không phải JSON hợp lệ: {e}")
    bai = data.get("bai") if isinstance(data, dict) and "bai" in data else (data if isinstance(data, list) else [data])
    return p, bai


def cmd_dang(a):
    p, ds = doc_plan(a.plan)
    goc = p.resolve().parent
    bay_gio = datetime.now(VN)
    if a.bay_gio:
        bay_gio = datetime.strptime(a.bay_gio, "%Y-%m-%d %H:%M").replace(tzinfo=VN)
    tong_loi = 0
    for i, bai in enumerate(ds, 1):
        ten = bai.get("ten", f"bai-{i}")
        dt, utc = doi_gio(bai.get("luc"))
        gio = f"{dt:%d/%m/%Y %H:%M} giờ VN = {utc} UTC" if dt else "đăng ngay"
        print(f"\n=== {i}. {ten} · {bai.get('loai', 'post')} · {gio}")
        print("Kênh: " + ", ".join(f"{k.get('nen_tang', '?')} {k.get('channel_id', '?')}" for k in bai.get("kenh", [])))
        print("Media: " + (", ".join(bai.get("media", [])) or "không có"))
        errs, warns = kiem_bai(bai, goc, bay_gio)
        for e in errs:
            print(f"  LỖI      {e}")
        for w in warns:
            print(f"  CẢNH BÁO {w}")
        if not errs and not warns:
            print("  OK")
        tong_loi += len(errs)
        if not a.that:
            fake = [f"<upload_id của {m}>" for m in bai.get("media", [])]
            print("Payload sẽ gửi (POST /posts):")
            print(json.dumps(payload(bai, fake), ensure_ascii=False, indent=2))
    if not a.that:
        print(f"\nCHẠY THỬ: không gửi gì. {tong_loi} lỗi. Đã xác nhận với người dùng thì chạy lại kèm --that.")
        sys.exit(1 if tong_loi else 0)
    if tong_loi:
        loi(f"còn {tong_loi} lỗi — sửa plan rồi chạy lại, chưa đăng bài nào.", code=1)
    key = doc_key(a.env)
    ket_qua = []
    for i, bai in enumerate(ds, 1):
        ups = [tai_len(goc / m, key) for m in bai.get("media", [])]
        _, res = goi("POST", "/posts", key, payload(bai, ups))
        print(f"Đã tạo bài {bai.get('ten', i)}: id {res.get('id')} · {res.get('status')}")
        ket_qua.append({"ten": bai.get("ten", f"bai-{i}"), "post_id": res.get("id"), "status": res.get("status"),
                        "luc": bai.get("luc")})
        time.sleep(1)
    out = p.with_suffix(".ket-qua.json")
    out.write_text(json.dumps(ket_qua, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Ghi id bài vào {out}. Sau giờ đăng chạy `pdk.py trang-thai <id>` cho từng bài.")


def cmd_trang_thai(a):
    key = doc_key(a.env)
    _, res = goi("GET", f"/posts/{a.post_id}", key)
    st = res.get("status")
    print(f"Bài {a.post_id}: {st}" + (f" · hẹn {res.get('scheduled_at')} UTC" if res.get("scheduled_at") else ""))
    hong = 0
    for d in res.get("deliveries", []):
        line = f"  {d.get('platform', ''):<10} kênh {d.get('channel_id')}: {d.get('state')}"
        if d.get("state") == "published" and d.get("remote_url"):
            line += f" · {d['remote_url']}"
        if d.get("state") == "failed":
            hong += 1
            line += f" · {d.get('error_code', '')} {d.get('error_message', '')}"
        print(line)
    if hong:
        print(f"{hong} kênh lỗi: sửa theo thông báo rồi tạo bài mới CHỈ cho các kênh đó (đừng đăng lại kênh đã lên).")
    sys.exit(1 if st in ("failed", "partially_published") else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--env", help="file .env chứa POSTDAKENH_API_KEY=... (hoặc API_KEY=...)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("kenh", help="liệt kê kênh đã kết nối")
    p = sub.add_parser("tai-len", help="tải một file ảnh/video lên")
    p.add_argument("file")
    p = sub.add_parser("dang", help="kiểm plan và (khi có --that) đăng thật")
    p.add_argument("--plan", required=True)
    p.add_argument("--that", action="store_true", help="đăng thật (mặc định chỉ chạy thử)")
    p.add_argument("--bay-gio", help="giả định giờ hiện tại 'YYYY-MM-DD HH:MM' (giờ VN) để kiểm thử")
    p = sub.add_parser("trang-thai", help="trạng thái từng kênh của một bài")
    p.add_argument("post_id")
    a = ap.parse_args()
    {"kenh": cmd_kenh, "tai-len": cmd_tai_len, "dang": cmd_dang, "trang-thai": cmd_trang_thai}[a.cmd](a)


if __name__ == "__main__":
    main()
