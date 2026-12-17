"""Finish a desktop recording: intro and outro cards, step badge, captions, click rings and app labels.

movie.py (SolidCraft alone) and split.py (CamCraft and SolidCraft side by side) write <base>.raw.mkv and
<base>.events.json; this draws every overlay as a PNG (Pillow, the Noto Sans of tests/fixtures/fonts) and
lays them over the recording with ffmpeg. Sizes are given for a 1000 px high screen and scaled to the
recording's height.

The cards have the layout of the YouTube thumbnails and the browser movies' intro (tests/lib/movie.ts):
- brand "solidcraft": the SolidCraft logo on the left, the blue SOLIDCRAFT tag, title and subtitle.
- brand "camcraft": the CamCraft card of tests/lib/movie.ts, with the animated logo
  (tests/fixtures/camcraft-logo.mp4) played over its poster as scripts/help-movie-mp4.py does. The
  outro is the plain card, without the logo.
A "labels" event draws a strip across the top that names each app over its half of the screen.
A step event with x and y puts its badge there. A "cut" event (start, end) takes that stretch out of the
finished movie: a wait the viewer need not sit through, such as a toolpath being planned.

The movie's YouTube title and description (docs/help/<name>.youtube.md) go into the mp4 as its title
and description tags, as scripts/help-movie-mp4.py does. Run on the host:

  python solidcraft-movies/burn.py out/solidcraft-movies/christmas-tree docs/help/solidcraft-christmas-tree.mp4
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / "tests/fixtures"
FONTS = FIX / "fonts"
BG = (22, 25, 31)
BRANDS = {  # tag colour, tag text, card logo
    "solidcraft": ((74, 154, 245), "SOLIDCRAFT", FIX / "solidcraft-logo.png"),
    "camcraft": ((232, 146, 58), "CAMCRAFT", FIX / "camcraft-logo-poster.png"),
}
GREY = (178, 190, 206)
CAP_BG, CAP_EDGE, CAP_SUB = (15, 18, 24, 235), (74, 144, 226, 255), (184, 196, 214)
FADE = 0.4
LOGO_MP4, LOGO_S = FIX / "camcraft-logo.mp4", 6.0


def font(weight, size):
    return ImageFont.truetype(str(FONTS / f"NotoSans-{weight}.ttf"), round(size))


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=f) > width and line:
            lines.append(line); line = word
        else:
            line = test
    return lines + ([line] if line else [])


def card_solidcraft(W, H, title, sub, path, logo=True):
    """The SolidCraft card: the 1600 x 1000 layout scaled to H and centred."""
    s = H / 1000
    ox = (W - 1600 * s) / 2
    tag, word, logo_png = BRANDS["solidcraft"]
    img = Image.new("RGB", (W, H), BG)
    if logo:
        lg = Image.open(logo_png).convert("RGBA").resize((round(540 * s),) * 2, Image.LANCZOS)
        img.paste(lg, (round(ox + 110 * s), round(H / 2 - 270 * s)), lg)
    d = ImageDraw.Draw(img)
    ft, fh, fs = font("Bold", 38 * s), font("Black", 93 * s), font("SemiBold", 33 * s)
    x, maxw = ox + (811 if logo else 240) * s, (700 if logo else 1200) * s
    tl, sl = wrap(d, title, fh, maxw), wrap(d, sub, fs, maxw)
    h = (46 + 9 + 8 + 29 + len(tl) * 97 + 29 + len(sl) * 43) * s
    y = (H - h) / 2
    d.text((x, y), word, font=ft, fill=tag); y += 55 * s
    d.rectangle([x, y, x + 111 * s, y + 8 * s], fill=tag); y += 37 * s
    for l in tl:
        d.text((x, y - 12 * s), l, font=fh, fill=(255, 255, 255)); y += 97 * s
    y += 29 * s
    for l in sl:
        d.text((x, y), l, font=fs, fill=GREY); y += 43 * s
    img.save(path)
    return None


def card_camcraft(W, H, title, sub, path, logo=True, tag_text="CAMCRAFT"):
    """The CamCraft card of tests/lib/movie.ts (a 1440 x 900 page) scaled to H and centred.
    Returns the logo's place {x, y, size} for the animation, or None for the plain card."""
    k = H / 900
    ox = (W - 1440 * k) / 2
    tag = BRANDS["camcraft"][0]
    img = Image.new("RGB", (W, H), BG)
    place = None
    if logo:
        size = round(780 * k)
        lx, ly = round(ox - 60 * k), round((H - size) / 2)
        lg = Image.open(BRANDS["camcraft"][2]).convert("RGB").resize((size, size), Image.LANCZOS)
        # the page's round mask: opaque to 70 % of the radius, clear at 100 %
        mask = Image.new("L", (size, size), 0)
        px, R = mask.load(), size / 2
        for yy in range(size):
            for xx in range(size):
                r = ((xx + .5 - R) ** 2 + (yy + .5 - R) ** 2) ** .5 / R
                px[xx, yy] = max(0, min(255, round(255 * (1 - r) / 0.30)))
        img.paste(lg, (lx, ly), mask)
        place = {"x": lx, "y": ly, "size": size}
        x, maxw, fh_px = lx + size + 10 * k, 620 * k, 84 * k
    else:
        x, maxw, fh_px = ox + 220 * k, 1000 * k, 64 * k
    d = ImageDraw.Draw(img)
    ft, fh, fs = font("Bold", 34 * k), font("Black", fh_px), font("SemiBold", 30 * k)
    tl, sl = wrap(d, title, fh, maxw), wrap(d, sub, fs, maxw)
    lh_t, lh_s = fh_px * 1.04, 30 * k * 1.3
    h = 34 * k * 1.3 + 8 * k + 7 * k + 26 * k + len(tl) * lh_t + (26 * k + len(sl) * lh_s if sl else 0)
    y = (H - h) / 2
    d.text((x, y), tag_text, font=ft, fill=tag); y += 34 * k * 1.3 + 8 * k
    d.rectangle([x, y, x + 100 * k, y + 7 * k], fill=tag); y += 7 * k + 26 * k
    for l in tl:
        d.text((x, y - 0.18 * fh_px), l, font=fh, fill=(255, 255, 255)); y += lh_t
    y += 26 * k
    for l in sl:
        d.text((x, y), l, font=fs, fill=GREY); y += lh_s
    img.save(path)
    return place


def runs(text):
    """'Click <b>Run</b>' -> [('Click ', False), ('Run', True)]"""
    out = []
    for i, part in enumerate(re.split(r"</?b>", text)):
        if part: out.append((part, i % 2 == 1))
    return out


def caption(s, text, sub, path):
    f, fb, fsub = font("SemiBold", 25 * s), font("Black", 25 * s), font("SemiBold", 19 * s)
    fsb = font("Bold", 19 * s)
    tmp = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    rs = runs(text)
    tw = sum(tmp.textlength(t, font=fb if b else f) for t, b in rs)
    sw = sum(tmp.textlength(t, font=fsb if b else fsub) for t, b in runs(sub)) if sub else 0
    bw = round(max(tw, sw) + 48 * s)
    bh = round((22 + 34 + (28 if sub else 0) + 18) * s)
    img = Image.new("RGBA", (bw + 2, bh + 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([1, 1, bw, bh], radius=round(11 * s), fill=CAP_BG, outline=CAP_EDGE, width=max(1, round(s)))
    x = (bw - tw) / 2 + 1
    for t, b in rs:
        d.text((x, 20 * s), t, font=fb if b else f, fill=(255, 255, 255)); x += d.textlength(t, font=fb if b else f)
    if sub:
        sx = (bw - sw) / 2 + 1
        for t, b in runs(sub):
            ff = fsb if b else fsub
            d.text((sx, 56 * s), t, font=ff, fill=CAP_SUB); sx += d.textlength(t, font=ff)
    img.save(path)
    return img.size


def badge(s, text, path):
    f = font("Bold", 17 * s)
    w = round(ImageDraw.Draw(Image.new("RGBA", (1, 1))).textlength(text, font=f) + 24 * s)
    h = round(32 * s)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=round(7 * s), fill=(74, 144, 226, 255))
    d.text((12 * s, 4 * s), text, font=f, fill=(255, 255, 255))
    img.save(path)
    return img.size


def ring(s, path):
    n = round(48 * s)
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(img).ellipse([3 * s, 3 * s, n - 4 * s, n - 4 * s], outline=(255, 204, 0, 255), width=round(4 * s))
    img.save(path)
    return n


def labels(W, h, items, path):
    """The strip across the top: each app's logo and name over its part of the screen."""
    img = Image.new("RGBA", (W, h), BG + (255,))
    d = ImageDraw.Draw(img)
    f = font("Bold", h * 0.44)
    for it in items:
        name, brand, x0, x1 = it["text"], it["brand"], it["x0"], it["x1"]
        if brand == "camcraft":  # the thumbnail's logo, the cube being milled, cut out of its background
            lg = Image.open(FIX / "camcraft-logo-thumb.png").convert("RGBA").crop((230, 180, 900, 850))
        else:
            lg = Image.open(BRANDS[brand][2]).convert("RGBA")
        n = round(h * 0.72)
        lg = lg.resize((n, n), Image.LANCZOS)
        tw = d.textlength(name, font=f)
        x = (x0 + x1 - (n + h * 0.25 + tw)) / 2
        img.paste(lg, (round(x), (h - n) // 2), lg)
        d.text((x + n + h * 0.25, h * 0.2), name, font=f, fill=BRANDS[brand][0])
    d.line([(W / 2, 0), (W / 2, h)], fill=(60, 66, 78, 255), width=2)
    img.save(path)


def youtube_tags(out):
    help_md = ROOT / "docs" / "help" / f"{Path(out).stem}.youtube.md"
    if not help_md.exists():
        return []
    head, _, body = help_md.read_text()[4:].partition("\n---\n")
    title = next((l.partition(":")[2].strip() for l in head.splitlines() if l.startswith("title:")), "")
    return ["-metadata", f"title={title}", "-metadata", f"description={body.strip()}"]


def main(base, out):
    ev = json.load(open(base + ".events.json"))
    W, H = ev["size"]
    s = H / 1000
    fps = ev["fps"]
    events = ev["events"]
    end = next(e["start"] for e in events if e["kind"] == "end")
    tmp = Path(tempfile.mkdtemp(prefix="sc-burn-"))
    inputs, chain = [], []

    def add(png, start, dur, x, y, fade_in=0.0, fade_out=0.0):
        k = len(chain) + 1
        inputs.extend(["-loop", "1", "-framerate", str(fps), "-t", f"{dur:.3f}", "-i", str(png)])
        f = f"[{k}:v]format=rgba"
        if fade_in: f += f",fade=t=in:st=0:d={fade_in}:alpha=1"
        if fade_out: f += f",fade=t=out:st={max(0.0, dur - fade_out):.3f}:d={fade_out}:alpha=1"
        f += f",setpts=PTS-STARTPTS+{start:.3f}/TB[o{k}]"
        chain.append((f, k, round(x), round(y)))

    breaks = sorted({e["start"] for e in events if e["kind"] in ("caption", "intro", "outro", "end")})
    steps = [e for e in events if e["kind"] == "step"]
    outro_at = min([e["start"] for e in events if e["kind"] == "outro"] + [end])
    strip = next((e for e in events if e["kind"] == "labels"), None)
    logo_anim = None
    for i, e in enumerate(events):
        k = e["kind"]
        if k in ("intro", "outro"):
            png = tmp / f"card{i}.png"
            brand = e.get("brand", "solidcraft")
            if brand == "camcraft":
                place = card_camcraft(W, H, e["text"], e["sub"], png, logo=k == "intro", tag_text=e.get("tag", "CAMCRAFT"))
            else:
                place = card_solidcraft(W, H, e["text"], e["sub"], png)
            if k == "intro":
                add(png, 0.0, e["end"], 0, 0, fade_out=FADE)
                if place: logo_anim = (place, e["end"])
            else:
                add(png, e["start"], end - e["start"] + 0.5, 0, 0, fade_in=FADE)
        elif k == "labels":
            png = tmp / "labels.png"
            labels(W, e["height"], e["items"], png)
            add(png, 0.0, outro_at + 0.5, 0, 0)
        elif k == "caption" and e["text"]:
            stop = next(b for b in breaks if b > e["start"])
            png = tmp / f"cap{i}.png"
            cw, ch = caption(s, e["text"], e["sub"], png)
            cx = e.get("cx", W / 2)
            add(png, e["start"], stop - e["start"], cx - cw / 2, e.get("bottom", H - 108 * s) - ch, fade_in=0.15)
        elif k == "step":
            nxt = [x["start"] for x in steps if x["start"] > e["start"]]
            stop = min(nxt + [outro_at, end])
            png = tmp / f"step{i}.png"
            bw, bh = badge(s, e["text"], png)
            if "x" in e:  # centred on a point the recorder chose
                bx, by = e["x"] - bw / 2, e["y"] - bh / 2
            elif strip:  # in the middle of the label strip
                bx, by = (W - bw) / 2, (strip["height"] - bh) / 2
            else:
                bx, by = 272 * s, 172 * s
            add(png, e["start"], stop - e["start"], bx, by, fade_in=0.15)
        elif k == "click":
            png = tmp / "ring.png"
            n = ring(s, png)
            add(png, e["start"], 0.55, e["x"] - n / 2, e["y"] - n / 2, fade_out=0.45)

    graph = [f for f, *_ in chain]
    last = "0:v"
    for f, k, x, y in chain:
        graph.append(f"[{last}][o{k}]overlay={x}:{y}:eof_action=pass[v{k}]")
        last = f"v{k}"
    logo_in = []
    if logo_anim:
        # the animated logo over the card's poster, as scripts/help-movie-mp4.py plays it: it ends where the
        # card starts to fade, holds its last frame and fades out with the card
        place, card_end = logo_anim
        fade_at = card_end - FADE
        at = fade_at - LOGO_S
        n, R = place["size"], place["size"] / 2
        li = len(chain) + 1
        logo_in = ["-i", str(LOGO_MP4)]
        graph.append(
            f"[{li}:v]fps={fps},scale={n}:{n},format=yuva444p,"
            f"geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*clip((1-hypot(X-{R},Y-{R})/{R})/0.30,0,1)',"
            + (f"trim=start={-at:.3f}," if at < 0 else "")
            + f"tpad=stop_mode=clone:stop_duration={FADE + 0.5},"
            f"fade=t=out:st={min(LOGO_S, fade_at):.3f}:d={FADE}:alpha=1,"
            f"setpts=PTS-STARTPTS+{max(0.0, at):.3f}/TB[logo]")
        graph.append(f"[{last}][logo]overlay={place['x']}:{place['y']}:eof_action=pass:"
                     f"enable='lte(t,{card_end:.3f})'[vlogo]")
        last = "vlogo"
    cuts = [(e["start"], e["end"]) for e in events if e["kind"] == "cut"]
    if cuts:  # long waits (a toolpath being planned) taken out of the finished movie
        gone = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in cuts)
        graph.append(f"[{last}]select='not({gone})',setpts=N/{fps}/TB[vcut]")
        last = "vcut"
        end -= sum(b - a for a, b in cuts)
    script = tmp / "graph.txt"
    script.write_text(";\n".join(graph))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", base + ".raw.mkv", *inputs, *logo_in,
                    "-/filter_complex", str(script), "-map", f"[{last}]", "-t", f"{end:.3f}",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart",
                    *youtube_tags(out), out], check=True)
    print(f"{out}: {end:.1f} s, {len(chain)} overlays" + (", logo" if logo_anim else ""))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
