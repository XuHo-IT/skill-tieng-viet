"""Tạo ảnh bằng CLI chính thức bạn đã đăng nhập: Codex (gói ChatGPT) hoặc Antigravity `agy` (gói Google).

  python tao_anh.py check [--probe]
  python tao_anh.py image --prompt "..." --out anh.jpg [--engine auto|codex|agy] [--thu-tu codex,agy]
                          [--aspect 4:5] [--size 1080x1350] [--text "Tiêu đề" --text "dòng phụ"]
                          [--ref nhan-vat.png ...] [--no-text] [--nen-phang "#101014"] [--timeout 600] [--dry-run]
  python tao_anh.py series --spec spec.json [--only 2 3] [--dry-run]   # bộ nhiều ảnh, ảnh 1 neo phong cách
  python tao_anh.py md --spec spec.json [--only 2 3]                    # bảng prompt để dán tay vào app ChatGPT/Gemini

Chỉ gọi CLI chính thức (`codex exec`, `agy -p`) bằng tài khoản của chính bạn trên máy này. Script không đọc, không chép
file đăng nhập hay token, không gọi thẳng máy chủ của hãng. Engine `auto` thử lần lượt theo --thu-tu (mặc định codex rồi agy),
bên nào lỗi hoặc hết lượt thì chuyển bên kế tiếp. Cần Pillow (pip install pillow) để xuất đúng định dạng và cắt kích thước.
Mã thoát: 0 xong, 1 thiếu CLI (check), 2 không tạo được ảnh / lỗi đầu vào.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

HOME = Path.home()
LOCAL = Path(os.environ.get("LOCALAPPDATA", HOME / "AppData" / "Local"))
IMAGE_EXT = (".png", ".jpg", ".jpeg", ".webp")
ASPECTS = {
    "4:5": "vertical 4:5 portrait composition",
    "3:4": "vertical 3:4 portrait composition",
    "9:16": "tall vertical 9:16 composition",
    "1:1": "square 1:1 composition",
    "16:9": "wide horizontal 16:9 composition",
    "4:3": "horizontal 4:3 composition",
}
QUOTA_HINTS = ("rate limit", "usage limit", "quota", "429", "too many requests", "limit reached", "resource exhausted")


class EngineError(RuntimeError):
    pass


def log(msg):
    print(msg, flush=True)


# ------------------------------------------------------------------ tìm CLI

def find_codex():
    if os.environ.get("CODEX_BIN"):
        return os.environ["CODEX_BIN"]
    exe = shutil.which("codex")
    if exe:
        return exe
    # Bản đi kèm app Codex trên Windows.
    bundled = sorted(glob.glob(str(LOCAL / "OpenAI" / "Codex" / "bin" / "*" / "codex.exe")),
                     key=os.path.getmtime, reverse=True)
    return bundled[0] if bundled else None


def find_agy():
    if os.environ.get("AGY_BIN"):
        return os.environ["AGY_BIN"]
    exe = shutil.which("agy")
    if exe:
        return exe
    p = LOCAL / "agy" / "bin" / "agy.exe"
    return str(p) if p.exists() else None


def _run(cmd, **kw):
    return subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8",
                          errors="replace", **kw)


# ------------------------------------------------------------------ prompt

ANCHOR_LINE = ("Match the background, colour palette, lighting and typography of the style anchor reference image "
               "(the first image of this series) so the whole set looks like one design, but draw new content.")


def build_prompt(a):
    parts = [a.prompt.strip().rstrip(".") + "."]
    if a.aspect:
        parts.append(f"Use a {ASPECTS.get(a.aspect, a.aspect + ' aspect ratio')}.")
    refs = list(a.ref or [])
    if refs:
        parts.append(f"Use the {len(refs)} attached reference image(s) for the character/product identity and look; "
                     "keep faces, shapes, colours and labels consistent with them.")
    if getattr(a, "anchor", None):
        parts.append(ANCHOR_LINE)
    if a.text and not a.no_text:
        lines = " ".join(f'Line {i}: "{t}"' for i, t in enumerate(a.text, 1))
        parts.append("Render this Vietnamese text in the image exactly as written, character for character, with every "
                     "Vietnamese diacritic correct, in a bold clean sans-serif, and no other words: "
                     f"{lines}. Keep all text at least 10% away from every edge.")
    if a.no_text:
        parts.append("No text, no letters, no logos, no watermark.")
    else:
        parts.append("No logos, no watermark, no other readable words.")
    return " ".join(parts)


def all_refs(a):
    refs = [r for r in [getattr(a, "anchor", None)] if r] + list(a.ref or [])
    return [str(Path(r).resolve()) for r in refs]


# ------------------------------------------------------------------ engine

def codex_cmd(a, out, desc):
    exe = find_codex() or "codex"
    work = out.parent
    target = work / f".codex-{out.stem}{out.suffix or '.png'}"
    prompt = (f"$imagegen Create one image: {desc} "
              f"After generating, copy the final image file to {target} . "
              f"Do not create or modify any other file. Finish with exactly one line: SAVED: <absolute path>")
    cmd = [exe, "exec", "-C", work, "--sandbox", "workspace-write", "--skip-git-repo-check", "--json",
           "-o", work / f".codex-{out.stem}-last.txt"]
    for r in all_refs(a):
        cmd += ["-i", r]
    cmd.append("-")
    return cmd, prompt, target


def run_codex(a, out, desc):
    exe = find_codex()
    if not exe or not Path(exe).exists():
        raise EngineError("không thấy Codex CLI (cài app Codex hoặc `npm i -g @openai/codex`, hoặc đặt biến CODEX_BIN)")
    cmd, prompt, target = codex_cmd(a, out, desc)
    started = time.time()
    try:
        p = _run(cmd, input=prompt, timeout=a.timeout)
    except subprocess.TimeoutExpired:
        raise EngineError(f"codex quá {a.timeout} giây")
    text = (p.stdout or "") + (p.stderr or "")
    m = re.search(r'"thread_id"\s*:\s*"([^"]+)"', p.stdout or "")
    thread = m.group(1) if m else None
    last = out.parent / f".codex-{out.stem}-last.txt"
    last_msg = last.read_text(encoding="utf-8", errors="replace") if last.exists() else ""
    last.unlink(missing_ok=True)
    # Ưu tiên bản gốc Codex lưu trong generated_images/<thread>/: bản Codex tự chép ra đôi khi bị nén lại.
    pattern = str(HOME / ".codex" / "generated_images" / (thread or "*") / "*")
    fresh = [f for f in glob.glob(pattern) if f.lower().endswith(IMAGE_EXT) and os.path.getmtime(f) >= started - 5]
    if fresh:
        target.unlink(missing_ok=True)
        return Path(max(fresh, key=os.path.getmtime)), {"thread_id": thread, "via": "generated_images"}
    if target.exists() and target.stat().st_mtime >= started - 5:
        return target, {"thread_id": thread, "via": "codex-tu-chep"}
    low = (text + last_msg).lower()
    if any(h in low for h in QUOTA_HINTS):
        raise EngineError("codex hết lượt / bị giới hạn: " + last_msg.strip()[:300])
    raise EngineError(f"codex không ra ảnh (mã {p.returncode}): {last_msg.strip()[:300] or text[-300:]}")


def agy_cmd(a, out, desc):
    exe = find_agy() or "agy"
    work = out.parent
    target = work / f".agy-{out.stem}.png"
    refs = all_refs(a)
    ref_line = (" Pass these reference images to the image tool, in this order: " + ", ".join(refs) + "."
                if refs else "")
    aspect = f" Use aspect ratio {a.aspect} (or the closest supported ratio)." if a.aspect else ""
    prompt = (f"Use your built-in image generation tool exactly once to create this image: {desc}{aspect}{ref_line} "
              f"Do not use any other tool except copying the resulting file. Copy the final image to {target} . "
              f"End your reply with exactly one line: IMAGE_PATH: <absolute path of the final file>")
    # --dangerously-skip-permissions: chạy không người trông nên phải tự duyệt lệnh chép file; giới hạn bằng --add-dir.
    cmd = [exe, "-p", prompt, "--dangerously-skip-permissions", "--add-dir", work,
           "--output-format", "json", "--print-timeout", f"{a.timeout}s"]
    if os.environ.get("AGY_MODEL"):
        cmd += ["--model", os.environ["AGY_MODEL"]]
    for d in sorted({str(Path(r).parent) for r in refs} - {str(work)}):
        cmd += ["--add-dir", d]
    return cmd, prompt, target


def run_agy(a, out, desc):
    exe = find_agy()
    if not exe or not Path(exe).exists():
        raise EngineError("không thấy Antigravity CLI `agy` (xem https://antigravity.google, cài CLI rồi chạy `agy` một lần để đăng nhập)")
    cmd, _prompt, target = agy_cmd(a, out, desc)
    started = time.time()
    try:
        p = _run(cmd, cwd=out.parent, stdin=subprocess.DEVNULL, timeout=a.timeout + 30)
    except subprocess.TimeoutExpired:
        raise EngineError(f"agy quá {a.timeout} giây")
    try:
        res = json.loads((p.stdout or "").strip().splitlines()[-1])
    except (ValueError, IndexError):
        raise EngineError(f"agy không trả JSON (mã {p.returncode}): {(p.stdout or p.stderr or '')[-300:]}")
    response = res.get("response") or ""
    if res.get("status") != "SUCCESS":
        err = str(res.get("error") or response)[:300]
        if any(h in err.lower() for h in QUOTA_HINTS):
            raise EngineError("agy hết lượt / bị giới hạn: " + err)
        raise EngineError(f"agy lỗi: {err}")
    if target.exists() and target.stat().st_mtime >= started - 5:
        return target, {"conversation_id": res.get("conversation_id"), "via": "agy-tu-chep"}
    m = re.search(r"IMAGE_PATH:\s*(.+)", response)
    if m and Path(m.group(1).strip()).exists():
        return Path(m.group(1).strip()), {"conversation_id": res.get("conversation_id"), "via": "image_path"}
    raise EngineError(f"agy không ra ảnh: {response[-300:]}")


ENGINES = {"codex": (run_codex, codex_cmd), "agy": (run_agy, agy_cmd)}


# ------------------------------------------------------------------ hậu kỳ

def hex_rgb(s):
    s = s.lstrip("#")
    if len(s) != 6:
        raise ValueError
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def finalize(src, out, size, flat):
    """Ghi lại đúng định dạng theo đuôi file (agy có khi ghi JPEG vào tên .png), trải nền phẳng nếu ảnh có vùng trong
    suốt mà xuất JPEG, và cắt giữa về đúng kích thước nếu có --size."""
    try:
        from PIL import Image, ImageOps
    except ImportError:
        shutil.copyfile(src, out)
        log("  (thiếu Pillow: chép nguyên ảnh, không đổi định dạng/kích thước — pip install pillow)")
        return "?", None
    im = Image.open(src)
    real = im.format
    ext = out.suffix.lower()
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    if has_alpha and ext != ".png":
        rgba = im.convert("RGBA")
        bg = Image.new("RGB", rgba.size, flat)
        bg.paste(rgba, mask=rgba.getchannel("A"))
        im = bg
    if size:
        w, h = (int(v) for v in size.lower().split("x"))
        im = ImageOps.fit(im if im.mode in ("RGB", "RGBA") else im.convert("RGB"), (w, h),
                          method=Image.LANCZOS, centering=(0.5, 0.5))
    if ext in (".jpg", ".jpeg"):
        im.convert("RGB").save(out, "JPEG", quality=92)
    elif ext == ".webp":
        im.save(out, "WEBP", quality=92)
    else:
        im.save(out, "PNG")
    return real, im.size


# ------------------------------------------------------------------ lệnh

def cmd_check(a):
    ok = False
    codex = find_codex()
    if codex and Path(codex).exists():
        ver = _run([codex, "--version"]).stdout.strip()
        login = _run([codex, "login", "status"])
        log(f"  codex : {ver} | {(login.stdout or login.stderr).strip()[:80]} | {codex}")
        ok = True
    else:
        log("  codex : KHÔNG TÌM THẤY (cài app Codex hoặc `npm i -g @openai/codex`, rồi `codex login`)")
    agy = find_agy()
    if agy and Path(agy).exists():
        ver = _run([agy, "--version"]).stdout.strip()
        line = f"  agy   : {ver} | {agy}"
        if a.probe:
            p = _run([agy, "-p", "Reply with the single word OK.", "--output-format", "json", "--print-timeout", "60s"],
                     stdin=subprocess.DEVNULL, timeout=120)
            line += f" | thử: {(p.stdout or p.stderr).strip()[:120]}"
        log(line)
        ok = True
    else:
        log("  agy   : KHÔNG TÌM THẤY (cài Antigravity CLI, rồi chạy `agy` một lần trong terminal để đăng nhập)")
    if shutil.which("gemini"):
        log("  gemini: có Gemini CLI, nhưng CLI này không có công cụ vẽ ảnh sẵn — skill không dùng (xem SKILL.md)")
    sys.exit(0 if ok else 1)


def generate(a):
    out = Path(a.out).resolve()
    if out.suffix.lower() not in IMAGE_EXT:
        out = out.with_suffix(".png")
    must = list(a.ref or []) + ([a.anchor] if getattr(a, "anchor", None) and not a.dry_run else [])
    for r in must:
        if not Path(r).exists():
            log(f"LỖI: không thấy ảnh tham chiếu {r}")
            return None
    try:
        flat = hex_rgb(a.nen_phang)
    except ValueError:
        log(f"LỖI: --nen-phang phải dạng #RRGGBB, nhận '{a.nen_phang}'")
        return None
    desc = build_prompt(a)
    order = [e.strip() for e in a.thu_tu.split(",") if e.strip()] if a.engine == "auto" else [a.engine]
    bad = [e for e in order if e not in ENGINES]
    if bad:
        log(f"LỖI: engine không hỗ trợ: {', '.join(bad)} (chỉ có codex, agy)")
        return None
    if a.dry_run:
        for name in order:
            cmd, prompt, _ = ENGINES[name][1](a, out, desc)
            shown = [str(c) if str(c) != prompt else "<PROMPT>" for c in cmd]
            log(f"[dry-run] {name}: {' '.join(shown)}")
            log(f"[dry-run] {name} prompt (gửi qua {'stdin' if name == 'codex' else 'tham số -p'}):\n{prompt}\n")
        return out
    out.parent.mkdir(parents=True, exist_ok=True)
    errors = {}
    for name in order:
        log(f"- {name}: đang tạo {out.name}...")
        t0 = time.time()
        try:
            src, meta = ENGINES[name][0](a, out, desc)
        except EngineError as e:
            errors[name] = str(e)
            log(f"  {name} lỗi: {e}")
            continue
        real, size = finalize(src, out, a.size, flat)
        if src.parent == out.parent and src.name.startswith((".codex-", ".agy-")):
            src.unlink(missing_ok=True)
        info = {"engine": name, "prompt": a.prompt, "text": a.text, "full_prompt": desc, "aspect": a.aspect,
                "size": list(size) if size else None, "source_format": real, "seconds": round(time.time() - t0, 1),
                "refs": all_refs(a), "created": time.strftime("%Y-%m-%dT%H:%M:%S"), **meta}
        if errors:
            info["fallback_from"] = errors
        out.with_suffix(out.suffix + ".json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
        log(f"Xong: {out} ({name}, {info['seconds']} giây, gốc {real} qua {meta.get('via')})")
        return out
    log(f"Không engine nào tạo được {out.name}: " + json.dumps(errors, ensure_ascii=False))
    return None


def cmd_image(a):
    a.anchor = None
    if not generate(a):
        sys.exit(2)


def load_spec(path):
    p = Path(path).resolve()
    if not p.exists():
        log(f"LỖI: không thấy {p}")
        sys.exit(2)
    try:
        return p, json.loads(p.read_text(encoding="utf-8"))
    except ValueError as e:
        log(f"LỖI: {p} không phải JSON hợp lệ: {e}")
        sys.exit(2)


def slide_args(spec, slide, base, a, n, first):
    def res(x):
        x = Path(x)
        return str(x if x.is_absolute() else base / x)
    return argparse.Namespace(
        prompt=f"{spec.get('style', '').strip()} {slide['prompt'].strip()}".strip(),
        out=res(slide["out"]), engine=slide.get("engine", spec.get("engine", "auto")),
        thu_tu=spec.get("thu_tu", a.thu_tu), aspect=slide.get("aspect", spec.get("aspect")),
        size=slide.get("size", spec.get("size")), text=slide.get("text", []), no_text=slide.get("no_text", False),
        ref=[res(r) for r in spec.get("refs", []) + slide.get("refs", [])],
        anchor=first if n > 1 and (Path(first).exists() or a.dry_run) else None,
        nen_phang=spec.get("nen_phang", a.nen_phang), timeout=spec.get("timeout", a.timeout), dry_run=a.dry_run)


def cmd_series(a):
    """spec.json: {"style", "refs", "aspect", "size", "engine", "thu_tu", "nen_phang", "timeout",
                   "slides": [{"out", "prompt", "text": [...], "refs": [...], "no_text": false}]}"""
    spec_path, spec = load_spec(a.spec)
    base = spec_path.parent
    slides = spec["slides"]
    first = str(base / slides[0]["out"])
    failed = []
    for n, slide in enumerate(slides, 1):
        if a.only and n not in a.only:
            continue
        log(f"[{n}/{len(slides)}]")
        if not generate(slide_args(spec, slide, base, a, n, first)):
            failed.append(n)
            if n == 1:
                log("Ảnh 1 là ảnh neo phong cách: dừng lại, sửa rồi chạy lại.")
                break
    if failed:
        log(f"Lỗi ở ảnh: {failed}. Chạy lại: tao_anh.py series --spec {spec_path} --only {' '.join(map(str, failed))}")
        sys.exit(2)


def cmd_md(a):
    """Bảng prompt để dán tay vào app ChatGPT/Gemini khi CLI hết lượt hoặc chưa cài."""
    spec_path, spec = load_spec(a.spec)
    base = spec_path.parent
    md = [f"# Bảng prompt · {spec_path.parent.name}", "",
          "Dán từng khối vào app tạo ảnh (ChatGPT, Gemini…). Đính kèm ảnh tham chiếu ghi ở mỗi mục theo đúng thứ tự. "
          "Từ ảnh 2 trở đi, đính kèm thêm ảnh 1 đã tạo để giữ cùng phong cách. Lưu ảnh đúng tên ở dòng 'Ra file'.", ""]
    count = 0
    first = str(base / spec["slides"][0]["out"])
    a.dry_run = True
    for n, slide in enumerate(spec["slides"], 1):
        if a.only and n not in a.only:
            continue
        ns = slide_args(spec, slide, base, a, n, first)
        refs = [Path(r).name for r in all_refs(ns)]
        md += [f"## Ảnh {n}", f"- Ra file: {slide['out']}",
               f"- Ảnh tham chiếu: {', '.join(refs) if refs else 'không'}", "", "```", build_prompt(ns), "```", ""]
        count += 1
    out = base / ("bang-prompt-lam-lai.md" if a.only else "bang-prompt.md")
    out.write_text("\n".join(md), encoding="utf-8")
    log(f"{out} ({count} ảnh)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("check", help="kiểm Codex/agy đã cài và đăng nhập chưa")
    p.add_argument("--probe", action="store_true", help="gửi một câu ngắn cho agy để thử đăng nhập")

    def common(p):
        p.add_argument("--thu-tu", default=os.environ.get("TAO_ANH_THU_TU", "codex,agy"),
                       help="thứ tự engine khi --engine auto, vd agy,codex")
        p.add_argument("--nen-phang", default="#101014", help="màu trải dưới vùng trong suốt khi xuất JPEG")
        p.add_argument("--timeout", type=int, default=600)
        p.add_argument("--dry-run", action="store_true", help="chỉ in lệnh CLI và prompt, không chạy")

    p = sub.add_parser("image", help="tạo một ảnh")
    p.add_argument("--prompt", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--engine", choices=["auto", "codex", "agy"], default="auto")
    p.add_argument("--aspect", choices=list(ASPECTS))
    p.add_argument("--size", help="cắt giữa + co về đúng kích thước, vd 1080x1350")
    p.add_argument("--ref", nargs="*", default=[], help="ảnh tham chiếu nhân vật/sản phẩm/phong cách")
    p.add_argument("--text", action="append", default=[], help="một dòng chữ tiếng Việt phải hiện đúng (lặp lại được)")
    p.add_argument("--no-text", action="store_true", help="ảnh không chữ (để tự chèn chữ sau)")
    common(p)
    p = sub.add_parser("series", help="bộ nhiều ảnh từ spec.json, ảnh 1 neo phong cách")
    p.add_argument("--spec", required=True)
    p.add_argument("--only", type=int, nargs="*")
    common(p)
    p = sub.add_parser("md", help="xuất bảng prompt để dán tay vào app")
    p.add_argument("--spec", required=True)
    p.add_argument("--only", type=int, nargs="*")
    common(p)
    a = ap.parse_args()
    {"check": cmd_check, "image": cmd_image, "series": cmd_series, "md": cmd_md}[a.cmd](a)


if __name__ == "__main__":
    main()
