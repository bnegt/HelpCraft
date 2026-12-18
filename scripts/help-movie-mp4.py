#!/usr/bin/env python3
"""scripts/help-movie-mp4.py out/help/<name>: make <name>.mp4 from the <name>.webm the spec recorded.

<name>.json (tests/lib/movie.ts) says what to keep:
- introAt: the movie starts there, at the intro card, so the app never shows before it.
- cut, cuts: still stretches to drop (the setup behind the card, a Generate that froze the page).
- logo: where the card shows the logo's first frame (the poster), {x, y, size} in video pixels.
  The animated logo (tests/fixtures/camcraft-logo.mp4) is played over it here, not in the page: a
  logo played in the page loses frames while the app is busy. It ends where the card starts to fade, found
  in the video itself (the first frame where the poster's area changes), and fades out with the card.
- voice: a narrated movie (tests/lib/movie.ts say()): `dir` under tests/fixtures/voice, `said` [[t, id]...]
  in the page's clock. Each clip <dir>/<id>.mp3 goes in at its time, moved like the picture by the start
  and the cuts, and shifted by how far the video's clock lags the page's: measured at the intro card's
  fade (`fadeAt`), where both are known. The voice is levelled to -16 LUFS for YouTube.
The movie's YouTube title and description (docs/help/<name>.youtube.md, scripts/youtube-upload.py)
go into the new mp4 as its title and description tags, so a re-recorded movie keeps its text.
"""
import json, subprocess, sys
from pathlib import Path

base = Path(sys.argv[1])
j = json.loads(base.with_suffix(".json").read_text())
webm, mp4 = base.with_suffix(".webm"), base.with_suffix(".mp4")
LOGO = Path(__file__).resolve().parent.parent / "tests/fixtures/camcraft-logo.mp4"
LOGO_S, FADE_S, FPS = 6.0, 0.3, 25

# The YouTube title and description, from the help file of the movie in docs/help/, as mp4 tags.
TAGS = []
help_md = LOGO.parent.parent.parent / "docs" / "help" / f"{base.name}.youtube.md"
if help_md.exists():
    text = help_md.read_text()
    head, _, body = text[4:].partition("\n---\n")
    title = next((l.partition(":")[2].strip() for l in head.splitlines() if l.startswith("title:")), "")
    TAGS = ["-metadata", f"title={title}", "-metadata", f"description={body.strip()}"]

cuts = sorted(c for c in [j.get("cut")] + (j.get("cuts") or []) if c and c[1] > 0)
keep, start = [], j["introAt"]
for a, b in cuts:
    if a > start: keep.append((start, a))
    start = max(start, b)
keep.append((start, None))
parts = [f"[0:v]trim=start={a}" + (f":end={b}" if b is not None else "") + f",setpts=PTS-STARTPTS[s{i}]"
         for i, (a, b) in enumerate(keep)]
movie = ";".join(parts) + ";" + "".join(f"[s{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1"

def run(*args, **kw):
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args], check=True, **kw)

def out_time(t):
    """A time in the page's clock -> the same moment in the mp4 (before the video-lag shift)."""
    pos = 0.0
    for a, b in keep:
        b = b if b is not None else float("inf")
        if t < a: return pos
        if t <= b: return pos + t - a
        pos += b - a
    return pos

def add_voice(fade=None):
    """Mix the narration into the mp4 just made (the picture is copied, not encoded again)."""
    v = j.get("voice")
    if not v: return
    vdir = LOGO.parent / "voice" / v["dir"]
    lag = fade - out_time(v["fadeAt"]) if fade is not None and v.get("fadeAt") else 0.0
    ins, chains = [], []
    for i, (t, cid) in enumerate(v["said"]):
        at = max(0.0, out_time(t) + lag)
        ins += ["-i", str(vdir / f"{cid}.mp3")]
        chains.append(f"[{i + 1}:a]aresample=48000,adelay={int(at * 1000)}:all=1[a{i}]")
    n = len(v["said"])
    graph = ";".join(chains) + ";" + "".join(f"[a{i}]" for i in range(n)) + \
        f"amix=inputs={n}:normalize=0:dropout_transition=0,apad,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]"
    tmp = mp4.with_suffix(".voice.mp4")
    run("-i", str(mp4), *ins, "-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-shortest",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", *TAGS, str(tmp))
    tmp.replace(mp4)
    print(f"{base}: {n} voice clips mixed in, video lag {lag:+.2f} s")

logo = j.get("logo")
if not logo:
    run("-i", str(webm), "-filter_complex", movie + "[v]", "-map", "[v]",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", *TAGS, str(mp4))
    add_voice()
    sys.exit()

# Where the card starts to fade: the poster's area is still until then (the card covers the cursor).
x, y, size = logo["x"], logo["y"], logo["size"]
# The logo may run off the left or top edge (the card puts it at x -60): probe the part on screen.
cx, cy = max(x, 0), max(y, 0)
probe = run("-i", str(webm), "-filter_complex",
            movie + f",fps={FPS},crop={size - (cx - x)}:{size - (cy - y)}:{cx}:{cy},signalstats,"
            "metadata=print:key=lavfi.signalstats.YAVG:file=-[v]",
            "-map", "[v]", "-t", "30", "-f", "null", "-", capture_output=True, text=True).stdout
ys = [float(l.split("=")[1]) for l in probe.splitlines() if "YAVG=" in l]
fade = next((i / FPS for i, v in enumerate(ys) if i > 5 and abs(v - ys[0]) > 1.0), None)
if fade is None:
    sys.exit(f"{base}: no fade of the intro card in the first 30 s")
logo_at = fade - LOGO_S
if logo_at < 0:
    print(f"{base}: the card is {fade:.2f} s, shorter than the logo: its first {-logo_at:.2f} s are left out")

# The logo at the poster's size, with the page's round mask (opaque to 70 % of the radius, clear at
# 100 %), held on its last frame and faded out with the card, starting at logo_at in the movie.
R = size / 2
anim = (f"[1:v]fps={FPS},scale={size}:{size},format=yuva444p,"
        f"geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*clip((1-hypot(X-{R},Y-{R})/{R})/0.30,0,1)',"
        + (f"trim=start={-logo_at:.3f}," if logo_at < 0 else "")
        + f"tpad=stop_mode=clone:stop_duration={FADE_S + 0.5},"
        f"fade=t=out:st={min(LOGO_S, fade):.3f}:d={FADE_S}:alpha=1,"
        f"setpts=PTS-STARTPTS+{max(0.0, logo_at):.3f}/TB[logo]")
graph = (movie + "[m];" + anim + ";"
         f"[m][logo]overlay={x}:{y}:eof_action=pass:enable='lte(t,{fade + FADE_S:.3f})'[v]")
run("-i", str(webm), "-i", str(LOGO), "-filter_complex", graph, "-map", "[v]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", *TAGS, str(mp4))
print(f"{base}: logo {max(0.0, logo_at):.2f}-{fade:.2f} s, card fades at {fade:.2f} s")
add_voice(fade)
