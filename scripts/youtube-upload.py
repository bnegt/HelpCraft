#!/usr/bin/env python3
"""Upload the help movies in docs/help/ to YouTube, each described by a help file beside it.

Each movie docs/help/<name>.mp4 has docs/help/<name>.youtube.md:

    ---
    title: CamCraft: making a contour toolpath
    playlist: CamCraft help
    video_id: dQw4w9WgXcQ
    sha256: 3f1c...
    uploaded: 2026-12-13
    previous: aBcDeFgHiJk
    ---
    The description, as many lines as it needs, exactly as YouTube shows it.

You write title, playlist (optional) and the description; this script writes video_id, sha256,
uploaded and previous. The title and description also go into the mp4 itself (its title and
description tags; `upload` and `link` write them, scripts/help-movie-mp4.py writes them into each new
recording), so a movie carries its text: an mp4 with tags and no help file gets one made from them. What `upload` does follows from them:
  no video_id                  upload the movie as a new video
  sha256 differs from the mp4  the movie changed: replace the video (YouTube cannot swap a video's
                               file, so: upload the new one, put it in the old one's playlists, make
                               the old one private, or delete it with --delete-old). New id and URL.
  sha256 matches               the movie is up to date: only the title and description are updated

  .venv/bin/python scripts/youtube-upload.py auth             sign in once (opens a browser)
  .venv/bin/python scripts/youtube-upload.py status           every movie: no help file / new / changed / up to date
  .venv/bin/python scripts/youtube-upload.py upload docs/help/contour-path.mp4 [...]
  .venv/bin/python scripts/youtube-upload.py thumb docs/help/contour-path.mp4
      Make docs/help/<name>.thumb.jpg (1280x720): the logo mid-cut on the left, the movie's name on the
      right. The name comes from the title: "CamCraft 2D Operations, Part 1: Face, ..." gives the
      heading "2D Operations", a "Part 1" badge and "Face, ..." below. thumb_title and thumb_sub in
      the help file override heading and line. `upload` sets the thumbnail when the .thumb.jpg exists.
  .venv/bin/python scripts/youtube-upload.py channel [--playlist "CamCraft help"]
                                                    the videos on the channel (or in a playlist), with length
  .venv/bin/python scripts/youtube-upload.py link docs/help/contour-path.mp4 VIDEO_ID [--current]
      For a video uploaded by hand: writes the help file from the video's title and description and
      records its id. With --current (the upload is this very mp4) also its sha256, so it counts as
      up to date; without, it counts as changed and the next upload replaces it.

Uploads are private unless --privacy public. Google may keep uploads from an API project it has not
audited private whatever is asked; on this project public worked (2026-12-13).
Setup: a Desktop OAuth client, ~/.config/helpcraft/client_secret.json; the sign-in is kept in
~/.config/helpcraft/youtube-token.json. Quota: about six uploads a day.
"""
import argparse, datetime, os, sys
from pathlib import Path

CONF = Path.home() / ".config" / "helpcraft"
SECRET, TOKEN = CONF / "client_secret.json", CONF / "youtube-token.json"
HELP = Path(__file__).resolve().parent.parent / "docs" / "help"
CHANNEL_FILE = HELP / "youtube-channel.txt"  # the one channel this writes to (its id on the first line)
SCOPES = ["https://www.googleapis.com/auth/youtube"]  # upload, playlists, and private/delete of the old one
KEYS = ["title", "thumb_title", "thumb_sub", "playlist", "video_id", "sha256", "uploaded", "previous"]
FIX = HELP.parent.parent / "tests" / "fixtures"
FONTS = Path("/usr/share/fonts/noto")


# ---- the help file ----

def help_file(mp4: Path) -> Path:
    return mp4.with_name(mp4.stem + ".youtube.md")


def read_help(path: Path) -> dict:
    text = path.read_text()
    if not text.startswith("---\n") or "\n---\n" not in text[4:]:
        sys.exit(f"{path}: should start with a --- block (title: ...) and end it with ---")
    head, body = text[4:].split("\n---\n", 1)
    meta = {}
    for line in head.splitlines():
        if line.strip():
            k, _, v = line.partition(":")
            meta[k.strip()] = v.strip()
    meta["description"] = body.strip()
    return meta


def write_help(path: Path, meta: dict):
    head = "".join(f"{k}: {meta[k]}\n" for k in KEYS if meta.get(k))
    path.write_text(f"---\n{head}---\n{meta.get('description', '').strip()}\n")


def mp4_tags(mp4: Path) -> dict:
    import json, subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags=title,description",
                          "-of", "json", str(mp4)], capture_output=True, text=True).stdout
    return json.loads(out or "{}").get("format", {}).get("tags", {})


def tag_mp4(mp4: Path, meta: dict):
    """Write the help file's title and description into the mp4, without re-encoding."""
    import subprocess
    want = {"title": meta["title"], "description": meta["description"]}
    if {k: mp4_tags(mp4).get(k, "") for k in want} == want:
        return
    tmp = mp4.with_name(mp4.stem + ".tagging.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-map", "0", "-c", "copy",
                    "-metadata", f"title={want['title']}", "-metadata", f"description={want['description']}",
                    "-movflags", "+faststart", str(tmp)], check=True)
    tmp.replace(mp4)
    print(f"{mp4.stem}: wrote the title and description into the mp4")


def help_from_tags(mp4: Path) -> bool:
    """An mp4 with title and description tags but no help file: make the help file from the tags."""
    hf, tags = help_file(mp4), mp4_tags(mp4)
    if hf.exists() or not (tags.get("title") and tags.get("description")):
        return False
    write_help(hf, {"title": tags["title"], "description": tags["description"]})
    print(f"{mp4.stem}: made {hf.name} from the mp4's title and description")
    return True


def sha256(path: Path) -> str:
    """SHA-256 of the movie's packets, not of the file: the title and description tags (which change
    with every text edit) are left out, so only a new recording counts as a changed movie."""
    import subprocess
    out = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-map", "0", "-c", "copy",
                          "-f", "hash", "-hash", "sha256", "-"], capture_output=True, text=True, check=True).stdout
    return out.strip().removeprefix("SHA256=")


def state(mp4: Path) -> str:
    hf = help_file(mp4)
    if not hf.exists():
        return "tagged, no help file" if mp4_tags(mp4).get("title") else "no help file"
    meta = read_help(hf)
    if not meta.get("video_id"):
        return "new"
    return "up to date" if meta.get("sha256") == sha256(mp4) else "changed"


# ---- YouTube ----

def youtube(interactive=False):
    """The YouTube client. With interactive, a sign-in that asks which channel (prompt=select_account)."""
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES) if TOKEN.exists() else None
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
        except Exception as e:
            if not interactive:
                sys.exit(f"the sign-in has expired ({e}): run `youtube-upload.py auth` again")
            creds = None
    if not creds or not creds.valid:
        if not interactive:
            sys.exit("not signed in: run `youtube-upload.py auth` first")
        if not SECRET.exists():
            sys.exit(f"no OAuth client at {SECRET}")
        creds = InstalledAppFlow.from_client_secrets_file(str(SECRET), SCOPES).run_local_server(port=0, prompt="select_account")
    CONF.mkdir(parents=True, exist_ok=True)
    TOKEN.write_text(creds.to_json())
    os.chmod(TOKEN, 0o600)
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def expected_channel():
    return CHANNEL_FILE.read_text().split()[0] if CHANNEL_FILE.exists() else None


def signed_in_channel(yt):
    items = yt.channels().list(part="snippet", mine=True).execute()["items"]
    return (items[0]["id"], items[0]["snippet"]["title"]) if items else (None, "no channel")


def check_channel(yt):
    """Refuse to touch any channel but the one in docs/help/youtube-channel.txt."""
    want = expected_channel()
    if not want:
        sys.exit(f"no {CHANNEL_FILE.name}: write the target channel's id there first")
    got, title = signed_in_channel(yt)
    if got != want:
        sys.exit(f"signed in as the channel {title!r} ({got}), not {want} from {CHANNEL_FILE.name}: "
                 "run `youtube-upload.py auth` again and pick that channel in Google's channel chooser")


def url(vid):
    return f"https://youtu.be/{vid}"


def my_playlists(yt):
    out, req = [], yt.playlists().list(part="snippet", mine=True, maxResults=50)
    while req:
        res = req.execute()
        out += res["items"]
        req = yt.playlists().list_next(req, res)
    return out


def playlist_id(yt, title):
    for p in my_playlists(yt):
        if p["snippet"]["title"] == title:
            return p["id"]
    p = yt.playlists().insert(part="snippet,status", body={
        "snippet": {"title": title}, "status": {"privacyStatus": "public"}}).execute()
    print(f"made playlist {title!r}")
    return p["id"]


def places_of(yt, vid):
    """[(playlist id, position)]: where vid is in my playlists."""
    out = []
    for p in my_playlists(yt):
        items = yt.playlistItems().list(part="snippet", playlistId=p["id"], videoId=vid).execute()["items"]
        out += [(p["id"], it["snippet"].get("position")) for it in items]
    return out


def add_to_playlist(yt, pid, vid, position=None):
    snippet = {"playlistId": pid, "resourceId": {"kind": "youtube#video", "videoId": vid}}
    if position is not None:
        snippet["position"] = position
    yt.playlistItems().insert(part="snippet", body={"snippet": snippet}).execute()


def snippet_of(meta):
    s = {"title": meta["title"], "description": meta["description"], "categoryId": "27"}  # Education
    if len(s["title"]) > 100:
        sys.exit(f"title is {len(s['title'])} characters; YouTube takes 100")
    if "<" in s["title"] + s["description"] or ">" in s["title"] + s["description"]:
        sys.exit("YouTube refuses < and > in titles and descriptions")
    return s


def cmd_upload(a):
    from googleapiclient.http import MediaFileUpload

    mp4 = Path(a.file).resolve()
    if not mp4.exists():
        sys.exit(f"no file {mp4}")
    hf = help_file(mp4)
    help_from_tags(mp4)
    if not hf.exists():
        sys.exit(f"{mp4.name} has no help file: write {hf} (title, playlist, description) first")
    meta = read_help(hf)
    if not meta.get("title") or not meta.get("description"):
        sys.exit(f"{hf}: needs a title and a description")
    tag_mp4(mp4, meta)  # before the hash: the tags are part of the file
    name, old, digest = mp4.stem, meta.get("video_id"), sha256(mp4)
    yt = youtube()
    check_channel(yt)

    if old and meta.get("sha256") == digest and not a.force:
        yt.videos().update(part="snippet", body={"id": old, "snippet": snippet_of(meta)}).execute()
        if meta.get("playlist") and not any(pid == playlist_id(yt, meta["playlist"]) for pid, _ in places_of(yt, old)):
            add_to_playlist(yt, playlist_id(yt, meta["playlist"]), old)
        print(f"{name}: the movie is unchanged; updated its title and description at {url(old)}")
        set_thumb(yt, mp4, old)
        return

    places = []
    if old:
        if yt.videos().list(part="id", id=old).execute()["items"]:
            places = places_of(yt, old)
        else:
            print(f"{name}: the old video {old} is gone from the channel; uploading as new")
            old = None

    body = {"snippet": snippet_of(meta), "status": {"privacyStatus": a.privacy, "selfDeclaredMadeForKids": False}}
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(mp4), chunksize=8 << 20, resumable=True))
    res = None
    while res is None:
        status, res = req.next_chunk()
        if status:
            print(f"  {name}: {int(status.progress() * 100)} %", flush=True)
    vid = res["id"]
    print(f"{name}: uploaded {url(vid)} ({res['status']['privacyStatus']})")

    # Record it before anything else can fail, so a rerun replaces this upload instead of adding another.
    meta.update(video_id=vid, sha256=digest, uploaded=datetime.date.today().isoformat())
    if old:
        meta["previous"] = ", ".join(x for x in [old, meta.get("previous", "")] if x)
    write_help(hf, meta)

    set_thumb(yt, mp4, vid)
    for pid, pos in places:
        add_to_playlist(yt, pid, vid, pos)
    if meta.get("playlist"):
        pid = playlist_id(yt, meta["playlist"])
        if pid not in [p for p, _ in places]:
            add_to_playlist(yt, pid, vid)

    if old:
        if a.keep_old:
            print(f"{name}: left the old video {url(old)} as it was (--keep-old)")
        elif a.delete_old:
            yt.videos().delete(id=old).execute()
            print(f"{name}: deleted the old video {old}")
        else:
            yt.videos().update(part="status", body={"id": old, "status": {"privacyStatus": "private"}}).execute()
            print(f"{name}: made the old video {url(old)} private (--delete-old deletes it)")
        print(f"links to {url(old)} now need {url(vid)}")


def iso_seconds(d):
    """PT4M36S -> 276. 0 for what YouTube gives a deleted or still processing video (P0D, or nothing)."""
    import re
    match = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not match:
        return 0
    h, m, s = (int(x or 0) for x in match.groups())
    return h * 3600 + m * 60 + s


def mp4_seconds(path):
    import subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True).stdout.strip()
    return float(out) if out else None


def cmd_channel(a):
    yt = youtube()
    if a.playlist:
        pl = [p for p in my_playlists(yt) if p["snippet"]["title"].lower() == a.playlist.lower()]
        if not pl:
            sys.exit(f"no playlist {a.playlist!r}; yours: " + ", ".join(p["snippet"]["title"] for p in my_playlists(yt)))
        pid = pl[0]["id"]
    else:
        ch = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]
        pid = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, req = [], yt.playlistItems().list(part="contentDetails", playlistId=pid, maxResults=50)
    while req:
        res = req.execute()
        ids += [it["contentDetails"]["videoId"] for it in res["items"]]
        req = yt.playlistItems().list_next(req, res)
    linked = {read_help(h).get("video_id"): h.name.removesuffix(".youtube.md") for h in HELP.glob("*.youtube.md")}
    for i in range(0, len(ids), 50):
        for v in yt.videos().list(part="snippet,contentDetails,status", id=",".join(ids[i:i + 50])).execute()["items"]:
            secs = iso_seconds(v["contentDetails"]["duration"])
            print(f"{v['id']}  {secs // 60}:{secs % 60:02}  {v['status']['privacyStatus']:8} "
                  f"{v['snippet']['title']}" + (f"  [{linked[v['id']]}]" if v["id"] in linked else ""))


def cmd_link(a):
    mp4 = Path(a.file).resolve()
    if not mp4.exists():
        sys.exit(f"no file {mp4}")
    hf = help_file(mp4)
    yt = youtube()
    check_channel(yt)
    items = yt.videos().list(part="snippet,contentDetails", id=a.video_id).execute()["items"]
    if not items:
        sys.exit(f"no video {a.video_id} on YouTube (or not yours)")
    v = items[0]
    help_from_tags(mp4)
    meta = read_help(hf) if hf.exists() else {}
    meta.setdefault("title", v["snippet"]["title"])
    if not meta.get("description"):
        meta["description"] = v["snippet"].get("description", "")
    meta["video_id"] = a.video_id
    tag_mp4(mp4, meta)
    meta.pop("sha256", None)
    if a.current:
        meta["sha256"] = sha256(mp4)
    if a.playlist:
        meta["playlist"] = a.playlist
    write_help(hf, meta)
    yt_s, local = iso_seconds(v["contentDetails"]["duration"]), mp4_seconds(mp4)
    print(f"{mp4.stem}: linked to {url(a.video_id)} ({v['snippet']['title']}); "
          f"YouTube {yt_s} s, the mp4 {local:.0f} s; {'up to date' if a.current else 'counts as changed'}")


def thumb_path(mp4: Path) -> Path:
    return mp4.with_name(mp4.stem + ".thumb.jpg")


def thumb_text(meta):
    """(heading, badge, line) for the thumbnail, from the title unless thumb_title/thumb_sub say."""
    import re
    title = re.sub(r"^\s*CamCraft\s*[:\-–]?\s*", "", meta["title"], flags=re.I)
    head, _, line = title.partition(":")
    badge = ""
    m = re.search(r",?\s*\b(Part\s+\d+)\s*$", head, flags=re.I)
    if m:
        head, badge = head[:m.start()], m.group(1)
    head = meta.get("thumb_title") or head.strip()
    line = meta.get("thumb_sub") or line.strip()
    return head[:1].upper() + head[1:], badge, line


def make_thumb(mp4: Path, meta: dict) -> Path:
    from PIL import Image, ImageDraw, ImageFilter, ImageFont

    W, H, BG, ORANGE, GREY = 1280, 720, (22, 25, 32), (232, 146, 58), (178, 190, 206)
    font = lambda w, size: ImageFont.truetype(str(FONTS / f"NotoSans-{w}.ttf"), size)
    img = Image.new("RGB", (W, H), BG)

    # The logo mid-cut, 760 px, left, fading into the background towards the text.
    logo = Image.open(FIX / "camcraft-logo-thumb.png").convert("RGB").resize((760, 760), Image.LANCZOS)
    mask = Image.new("L", logo.size, 255)
    md = ImageDraw.Draw(mask)
    for i in range(160):  # right edge: fade out over 160 px
        md.line([(759 - i, 0), (759 - i, 759)], fill=int(255 * i / 160))
    img.paste(logo, (-110, -20), mask)

    d = ImageDraw.Draw(img)
    head, badge, line = thumb_text(meta)
    X, RIGHT = 600, W - 60
    width = RIGHT - X

    def wrap(text, f, max_lines):
        words, lines = text.split(), [""]
        for w in words:
            t = (lines[-1] + " " + w).strip()
            if d.textlength(t, font=f) <= width or not lines[-1]:
                lines[-1] = t
            else:
                lines.append(w)
        return lines if len(lines) <= max_lines else None

    for size in range(118, 40, -4):  # the biggest heading that fits in three lines
        hf = font("Black", size)
        hl = wrap(head, hf, 3)
        if hl and all(d.textlength(l, font=hf) <= width for l in hl):
            break
    lf = None
    for size in range(40, 22, -2):
        lf = font("SemiBold", size)
        ll = wrap(line, lf, 3) if line else []
        if ll is not None:
            break

    tag_f = font("Bold", 34)
    blocks = 34 + 26 + len(hl) * int(hf.size * 1.08) + (24 + len(ll) * int(lf.size * 1.3) if ll else 0)
    blocks += (74 if badge else 0) + int(hf.size * 0.18)
    y = max(40, (H - blocks) // 2)

    d.text((X, y), "CAMCRAFT", font=tag_f, fill=ORANGE)
    d.rectangle([X, y + 50, X + 90, y + 56], fill=ORANGE)
    y += 34 + 34
    for l in hl:
        d.text((X, y), l, font=hf, fill=(255, 255, 255))
        y += int(hf.size * 1.08)
    y += int(hf.size * 0.18)  # room for the descenders (the p in Operations)
    if badge:
        bf = font("Black", 40)
        tw = d.textlength(badge.upper(), font=bf)
        d.rounded_rectangle([X, y + 12, X + tw + 36, y + 70], radius=10, fill=ORANGE)
        d.text((X + 18, y + 14), badge.upper(), font=bf, fill=BG)
        y += 82
    if ll:
        y += 16
        for l in ll:
            d.text((X, y), l, font=lf, fill=GREY)
            y += int(lf.size * 1.3)

    out = thumb_path(mp4)
    img.save(out, "JPEG", quality=90, optimize=True)
    return out


def set_thumb(yt, mp4: Path, vid: str):
    from googleapiclient.http import MediaFileUpload
    t = thumb_path(mp4)
    if not t.exists():  # a movie uploaded for the first time: make its thumbnail now
        t = make_thumb(mp4, read_help(help_file(mp4)))
    try:
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(t), mimetype="image/jpeg")).execute()
        print(f"{mp4.stem}: set the thumbnail {t.name}")
    except Exception as e:  # custom thumbnails need a verified channel
        print(f"{mp4.stem}: YouTube refused the thumbnail ({e}); a verified channel can set one")


def cmd_thumb(a):
    mp4 = Path(a.file).resolve()
    hf = help_file(mp4)
    if not hf.exists():
        sys.exit(f"{mp4.name} has no help file")
    print(f"{mp4.stem}: made {make_thumb(mp4, read_help(hf))}")


def cmd_status(_):
    for mp4 in sorted(HELP.glob("*.mp4")):
        hf = help_file(mp4)
        vid = read_help(hf).get("video_id") if hf.exists() else None
        print(f"{mp4.stem:36} {state(mp4):14} {url(vid) if vid else ''}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("auth", help="sign in once (opens a browser)")
    sub.add_parser("status", help="every movie in docs/help: no help file / new / changed / up to date")
    u = sub.add_parser("upload", help="upload a movie, replace it if it changed, or update its text")
    u.add_argument("file")
    u.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    u.add_argument("--delete-old", action="store_true", help="delete the replaced video instead of making it private")
    u.add_argument("--keep-old", action="store_true",
                   help="leave the replaced video as it is (e.g. public until the new one is made public)")
    u.add_argument("--force", action="store_true", help="upload again even if the movie is unchanged")
    t = sub.add_parser("thumb", help="make docs/help/<name>.thumb.jpg from the title and the logo")
    t.add_argument("file")
    c = sub.add_parser("channel", help="the videos on the channel, or in one playlist")
    c.add_argument("--playlist")
    l = sub.add_parser("link", help="tie a movie to a video uploaded by hand")
    l.add_argument("file")
    l.add_argument("video_id")
    l.add_argument("--playlist", help="the playlist to keep it in")
    l.add_argument("--current", action="store_true", help="the video is this very mp4: count it as up to date")
    a = p.parse_args()
    if a.cmd == "auth":
        if TOKEN.exists():
            TOKEN.unlink()  # a fresh sign-in, so Google asks which channel
        yt = youtube(interactive=True)
        got, title = signed_in_channel(yt)
        want = expected_channel()
        print(f"signed in as the channel {title!r} ({got})")
        if want and got != want:
            print(f"  not the channel in {CHANNEL_FILE.name} ({want}): uploads will be refused. Run auth again "
                  "and pick that channel in Google's channel chooser")
    elif a.cmd == "status":
        cmd_status(a)
    elif a.cmd == "thumb":
        cmd_thumb(a)
    elif a.cmd == "channel":
        cmd_channel(a)
    elif a.cmd == "link":
        cmd_link(a)
    else:
        cmd_upload(a)


if __name__ == "__main__":
    main()
