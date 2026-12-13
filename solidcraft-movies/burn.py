"""Finish a SolidCraft desktop recording: intro and outro cards, step badge, captions and click rings.

movie.py writes <base>.raw.mkv and <base>.events.json; this draws every overlay as a PNG (Pillow, the
Noto Sans of tests/fixtures/fonts) and lays them over the recording with ffmpeg. The cards have the
layout of the CamCraft movies' intro (tests/lib/movie.ts) and the YouTube thumbnails: the SolidCraft
logo large on the left, the SOLIDCRAFT tag, title and subtitle on the right. Run on the host:

  python solidcraft-movies/burn.py out/solidcraft-movies/christmas-tree docs/help/solidcraft-christmas-tree.mp4
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "tests/fixtures/fonts"
LOGO = ROOT / "tests/fixtures/solidcraft-logo.png"
BG = (22, 25, 31)
TAG = (74, 154, 245)          # SolidCraft blue, where the CamCraft card has orange
GREY = (178, 190, 206)
CAP_BG, CAP_EDGE, CAP_SUB = (15, 18, 24, 235), (74, 144, 226, 255), (184, 196, 214)
FADE = 0.4


def font(weight, size):
    return ImageFont.truetype(str(FONTS / f"NotoSans-{weight}.ttf"), size)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=f) > width and line:
            lines.append(line); line = word
        else:
            line = test
    return lines + ([line] if line else [])


def card(W, H, title, sub, path):
    """The card at 1600 x 1000: the page's 1440 x 900 layout scaled by 10/9."""
    img = Image.new("RGB", (W, H), BG)
    logo = Image.open(LOGO).convert("RGBA").resize((540, 540), Image.LANCZOS)
    img.paste(logo, (380 - 270, H // 2 - 270), logo)
    d = ImageDraw.Draw(img)
    ft, fh, fs = font("Bold", 38), font("Black", 93), font("SemiBold", 33)
    x, maxw = 811, 700
    tl = wrap(d, title, fh, maxw)
    sl = wrap(d, sub, fs, maxw)
    h = 46 + 9 + 8 + 29 + len(tl) * 97 + 29 + len(sl) * 43
    y = (H - h) // 2
    d.text((x, y), "SOLIDCRAFT", font=ft, fill=TAG); y += 46 + 9
    d.rectangle([x, y, x + 111, y + 8], fill=TAG); y += 8 + 29
    for l in tl:
        d.text((x, y - 12), l, font=fh, fill=(255, 255, 255)); y += 97
    y += 29
    for l in sl:
        d.text((x, y), l, font=fs, fill=GREY); y += 43
    img.save(path)


def runs(text):
    """'Click <b>Run</b>' -> [('Click ', False), ('Run', True)]"""
    out = []
    for i, part in enumerate(re.split(r"</?b>", text)):
        if part: out.append((part, i % 2 == 1))
    return out


def caption(W, text, sub, path):
    f, fb, fsub = font("SemiBold", 25), font("Black", 25), font("Regular", 19) if (FONTS / "NotoSans-Regular.ttf").exists() else font("SemiBold", 19)
    tmp = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    rs = runs(text)
    tw = sum(tmp.textlength(t, font=fb if b else f) for t, b in rs)
    sw = tmp.textlength(re.sub(r"</?b>", "", sub), font=fsub) if sub else 0
    bw = int(max(tw, sw)) + 48
    bh = 22 + 34 + (28 if sub else 0) + 18
    img = Image.new("RGBA", (bw + 2, bh + 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([1, 1, bw, bh], radius=11, fill=CAP_BG, outline=CAP_EDGE, width=1)
    x = (bw - tw) / 2 + 1
    for t, b in rs:
        d.text((x, 20), t, font=fb if b else f, fill=(255, 255, 255)); x += d.textlength(t, font=fb if b else f)
    if sub:
        sx = (bw - sw) / 2 + 1
        for t, b in runs(sub):
            ff = font("Bold", 19) if b else fsub
            d.text((sx, 56), t, font=ff, fill=CAP_SUB); sx += d.textlength(t, font=ff)
    img.save(path)
    return img.size


def badge(text, path):
    f = font("Bold", 17)
    w = int(ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(text, font=f)) + 24
    img = Image.new("RGBA", (w, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, w - 1, 31], radius=7, fill=(74, 144, 226, 255))
    d.text((12, 4), text, font=f, fill=(255, 255, 255))
    img.save(path)


def ring(path):
    img = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    ImageDraw.Draw(img).ellipse([3, 3, 44, 44], outline=(255, 204, 0, 255), width=4)
    img.save(path)


def main(base, out):
    ev = json.load(open(base + ".events.json"))
    W, H = ev["size"]
    events = ev["events"]
    end = next(e["start"] for e in events if e["kind"] == "end")
    tmp = Path(tempfile.mkdtemp(prefix="sc-burn-"))
    inputs, chain = [], []

    def add(png, start, dur, x, y, fade_in=0.0, fade_out=0.0):
        k = len(inputs) // 8 + 1
        inputs.extend(["-loop", "1", "-framerate", str(ev["fps"]), "-t", f"{dur:.3f}", "-i", str(png)])
        f = f"[{k}:v]format=rgba"
        if fade_in: f += f",fade=t=in:st=0:d={fade_in}:alpha=1"
        if fade_out: f += f",fade=t=out:st={max(0.0, dur - fade_out):.3f}:d={fade_out}:alpha=1"
        f += f",setpts=PTS-STARTPTS+{start:.3f}/TB[o{k}]"
        chain.append((f, k, x, y))

    breaks = sorted({e["start"] for e in events if e["kind"] in ("caption", "intro", "outro", "end")})
    steps = [e for e in events if e["kind"] == "step"]
    for i, e in enumerate(events):
        k = e["kind"]
        if k in ("intro", "outro"):
            png = tmp / f"card{i}.png"
            card(W, H, e["text"], e["sub"], png)
            if k == "intro":
                add(png, 0.0, e["end"], 0, 0, fade_out=FADE)
            else:
                add(png, e["start"], end - e["start"] + 0.5, 0, 0, fade_in=FADE)
        elif k == "caption" and e["text"]:
            stop = next(b for b in breaks if b > e["start"])
            png = tmp / f"cap{i}.png"
            cw, ch = caption(W, e["text"], e["sub"], png)
            add(png, e["start"], stop - e["start"], (W - cw) // 2, H - 108 - ch, fade_in=0.15)
        elif k == "step":
            nxt = [s["start"] for s in steps if s["start"] > e["start"]]
            outro = [o["start"] for o in events if o["kind"] == "outro"]
            stop = min(nxt + outro + [end])
            png = tmp / f"step{i}.png"
            badge(e["text"], png)
            add(png, e["start"], stop - e["start"], 272, 172, fade_in=0.15)
        elif k == "click":
            png = tmp / "ring.png"
            if not png.exists(): ring(png)
            add(png, e["start"], 0.55, e["x"] - 24, e["y"] - 24, fade_out=0.45)

    graph = [f for f, *_ in chain]
    last = "0:v"
    for f, k, x, y in chain:
        graph.append(f"[{last}][o{k}]overlay={x}:{y}:eof_action=pass[v{k}]")
        last = f"v{k}"
    script = tmp / "graph.txt"
    script.write_text(";\n".join(graph))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", base + ".raw.mkv", *inputs,
                    "-/filter_complex", str(script), "-map", f"[{last}]", "-t", f"{end:.3f}",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", out], check=True)
    print(f"{out}: {end:.1f} s, {len(chain)} overlays")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
