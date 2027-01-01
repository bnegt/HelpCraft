"""Serve the manuscript studio and the two project manuscripts."""

import argparse
from io import BytesIO
import json
import os
import re
from threading import Lock
import time
from urllib.error import URLError
from urllib.request import Request, urlopen
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

STUDIO = Path(__file__).resolve().parent
REPO = STUDIO.parent
VOICE_DIR = STUDIO.parent / "out" / "narration-voices"
PIPER_LOCK = Lock()
PIPER_VOICES = {}
VOICE_CHOICES = (
    {"id": "en_US-lessac-medium", "name": "Lessac", "lang": "en-US"},
    {"id": "en_GB-alba-medium", "name": "Alba", "lang": "en-GB"},
)
# Kokoro-FastAPI (docker container kokoro-tts): its English voices join the list while it answers.
KOKORO_URL = os.environ.get("KOKORO_URL", "http://127.0.0.1:8880/v1").rstrip("/")
KOKORO_RATE = 24000
KOKORO_CACHE = {"at": 0.0, "voices": []}
OPENAI_SAMPLES = {
    "/voiceover/openai-marin.mp3": ("sample-plate-marin.mp3", "audio/mpeg"),
    "/voiceover/openai-cedar.mp3": ("sample-plate-cedar.mp3", "audio/mpeg"),
    "/voiceover/openai-preview.mp4": ("roughing-voiceover-preview.mp4", "video/mp4"),
}
FILES = {
    "/": (STUDIO / "index.html", "text/html"),
    "/app.css": (STUDIO / "app.css", "text/css"),
    "/app.js": (STUDIO / "app.js", "text/javascript"),
}
PRODUCTIONS = {
    "roughing": ("Video 1 · 3D roughing och finishing", "3d-rough-finish"),
    "tooling": ("Video 2 · CNC tooling", "cnc-tooling"),
}
HELP_TITLES = {
    "3d-surface": "Bearbeta en 3D-yta",
    "contour-path": "Skapa en konturbana",
    "ops-2d-a": "2D-operationer · Del 1",
    "ops-2d-b": "2D-operationer · Del 2",
    "solidcraft-square-body": "Skapa en fyrkantig kropp",
}


def help_manuscripts(root):
    manuscripts = root / "docs/manus"
    paths = {
        "3d-surface": manuscripts / "camcraft/3d-surface/README.md",
        "solidcraft-square-body": manuscripts / "solidcraft-square-body.md",
    }
    for path in (manuscripts / "camcraft/deepdive").glob("[0-9]*-*.md"):
        paths["deepdive-" + path.stem.split("-", 1)[1]] = path
    for path in (manuscripts / "pcbcraft").glob("[0-9]*-*.md"):
        paths["pcbcraft-manus-" + path.stem] = path
    return paths


def film_catalog(root, production_manus):
    films = []
    sample_dir = root / "out/voiceover-openai"
    routes = {
        route: (sample_dir / filename, content_type)
        for route, (filename, content_type) in OPENAI_SAMPLES.items()
        if (sample_dir / filename).is_file()
    }

    def add(project, script, movie=None, video_id=None):
        stem = project["id"]
        if script and script.is_file():
            project["script"] = f"/manus/{stem}.md"
            routes[project["script"]] = (script, "text/plain")
        if movie:
            project["movie"] = f"/film/{stem}{movie.suffix}"
            routes[project["movie"]] = (movie, "video/" + movie.suffix[1:])
        if video_id:
            project["youtube"] = f"https://www.youtube.com/watch?v={video_id}"
        if stem in {"roughing", "3d-roughing", "3d-rough-finish"}:
            project["voiceover"] = {
                voice: route for voice, route in (
                    ("marin", "/voiceover/openai-marin.mp3"),
                    ("cedar", "/voiceover/openai-cedar.mp3"),
                    ("preview", "/voiceover/openai-preview.mp4"),
                ) if route in routes
            }
        films.append(project)

    for stem, (title, folder) in PRODUCTIONS.items():
        script = production_manus / folder / "README.md"
        if script.is_file():
            text = script.read_text(encoding="utf-8")
            runtime = re.findall(r"^#{2,3} \d+:\d\d[–-](\d+:\d\d) · ", text, re.M)
            add(dict(id=stem, title=title, group="Pågående filmer", subtitle=runtime[-1] if runtime else ""), script)

    published = root / "docs/help"
    recordings = root / "out/help"
    scripts = help_manuscripts(root)
    metadata = {
        path.name.removesuffix(".youtube.md"): path
        for directory in (recordings, published)
        for path in directory.glob("*.youtube.md")
    }
    movies = {}
    for directory in (recordings, published):
        for extension in (".webm", ".mp4"):
            for path in directory.glob("*" + extension):
                if path.is_file() and (path.stem not in movies or extension == ".mp4"):
                    movies[path.stem] = path

    for stem in sorted(set(movies) | set(metadata) | set(scripts)):
        if not re.fullmatch(r"[a-z0-9-]+", stem):
            continue
        script = scripts.get(stem)
        fields = {}
        if stem in metadata:
            front_matter = metadata[stem].read_text(encoding="utf-8").split("---", 2)[1:2]
            if front_matter:
                fields = dict(re.findall(r"^(title|thumb_title|video_id):\s*(.+)$", front_matter[0], re.M))
        video_id = fields.get("video_id", "").strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
            video_id = None
        title = HELP_TITLES.get(stem) or fields.get("thumb_title") or fields.get("title")
        if not title and script:
            heading = re.search(r"^# (.+)$", script.read_text(encoding="utf-8"), re.M)
            title = heading.group(1).partition(": ")[2] if heading else None
        group = "CamCraft"
        if stem.startswith("deepdive-"):
            group = "CamCraft · Deep dives"
        elif stem.startswith("pcbcraft-"):
            group = "PCBCraft"
        elif stem.startswith("solidcraft-"):
            group = "SolidCraft"
        subtitle = "Lokal film" if stem in movies else "YouTube" if video_id else "Manus"
        add(dict(id=stem, title=title or stem.replace("-", " ").capitalize(), group=group, subtitle=subtitle),
            script, movies.get(stem), video_id)
    return films, routes


def kokoro_voices():
    """Kokoro's English voices (a = American, b = British), asked again at most every 30 s."""
    if time.monotonic() - KOKORO_CACHE["at"] > 30:
        try:
            with urlopen(KOKORO_URL + "/audio/voices", timeout=1.5) as response:
                listed = json.load(response)["voices"]
            KOKORO_CACHE["voices"] = [
                {"id": "kokoro:" + v["id"], "name": v["id"], "lang": "en-US" if v["id"][0] == "a" else "en-GB",
                 "engine": "Kokoro"}
                for v in listed if v["id"][:1] in "ab" and v["id"][1:2] in "fm" and "_v0" not in v["id"]
            ]
        except (OSError, URLError, ValueError, KeyError):
            KOKORO_CACHE["voices"] = []
        KOKORO_CACHE["at"] = time.monotonic()
    return KOKORO_CACHE["voices"]


def installed_voices():
    try:
        import piper_tts
        piper = [
            {**choice, "engine": "Piper"} for choice in VOICE_CHOICES
            if all((VOICE_DIR / (choice["id"] + suffix)).is_file() for suffix in (".onnx", ".onnx.json"))
        ]
    except ImportError:
        piper = []
    return piper + kokoro_voices()


def kokoro_narrate(voice_id, paragraphs, rate, pause_ms):
    """Each paragraph from Kokoro as raw 16-bit PCM at 24 kHz, joined with pause_ms of silence."""
    audio = BytesIO()
    with wave.open(audio, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(KOKORO_RATE)
        for index, paragraph in enumerate(paragraphs):
            if index:
                wav.writeframesraw(bytes(KOKORO_RATE * pause_ms // 1000 * 2))
            body = json.dumps({"model": "kokoro", "voice": voice_id.removeprefix("kokoro:"), "input": paragraph,
                               "speed": rate, "response_format": "pcm", "stream": False}).encode()
            request = Request(KOKORO_URL + "/audio/speech", data=body, headers={"Content-Type": "application/json"})
            with urlopen(request, timeout=120) as response:
                wav.writeframesraw(response.read())
    return audio.getvalue()


def voice_manuscript(folder):
    """A narrated movie's script.json (scripts/voice-clips.cjs) as a manuscript: one chapter per clip,
    timed by its clip when there is one."""
    script = json.loads((folder / "script.json").read_text())
    durations_file = folder / "durations.json"
    durations = json.loads(durations_file.read_text()) if durations_file.is_file() else {}
    clock, lines = 0.0, [f"# {folder.name}", ""]
    stamp = lambda t: f"{int(t // 60)}:{int(t % 60):02d}"
    for clip, text in script["lines"]:
        length = durations.get(clip, len(text.split()) / 2.6)
        lines += [f"### {stamp(clock)}–{stamp(clock + length)} · {clip}", "", f"> {text}", "",
                  f"Clip `{clip}.mp3` · {script.get('engine', '')} {script.get('voice', '')}", ""]
        clock += length + 0.35
    return "\n".join(lines).encode()


def narrate(voice_id, paragraphs, rate, pause_ms):
    if voice_id.startswith("kokoro:"):
        return kokoro_narrate(voice_id, paragraphs, rate, pause_ms)
    from piper_tts import PiperVoice, SynthesisConfig

    config = SynthesisConfig(length_scale=1 / rate, sentence_silence=0.15)
    audio = BytesIO()
    with PIPER_LOCK, wave.open(audio, "wb") as wav:
        if voice_id not in PIPER_VOICES:
            PIPER_VOICES[voice_id] = PiperVoice.load(VOICE_DIR / (voice_id + ".onnx"))
        voice = PIPER_VOICES[voice_id]
        for index, paragraph in enumerate(paragraphs):
            if index:
                silence_samples = wav.getframerate() * pause_ms // 1000
                wav.writeframesraw(bytes(silence_samples * wav.getnchannels() * wav.getsampwidth()))
            voice.synthesize_wav(paragraph, wav, syn_config=config, set_wav_format=index == 0)
    return audio.getvalue()


class StudioHandler(BaseHTTPRequestHandler):
    def send_media(self, path, content_type, head_only=False):
        try:
            movie = path.open("rb")
        except OSError:
            self.send_error(404)
            return
        with movie:
            size = movie.seek(0, 2)
            start, end = 0, size - 1
            requested = self.headers.get("Range")
            if requested:
                match = re.fullmatch(r"bytes=(\d{0,19})-(\d{0,19})", requested)
                if match and match[1]:
                    start = int(match[1])
                    if match[2]:
                        end = min(end, int(match[2]))
                elif match and match[2]:
                    start = max(0, size - int(match[2]))
                if not match or not any(match.groups()) or start > end:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.end_headers()
                    return
            self.send_response(206 if requested else 200)
            self.send_header("Content-Type", content_type)
            self.send_header("Accept-Ranges", "bytes")
            length = end - start + 1
            self.send_header("Content-Length", str(length))
            if requested:
                self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.end_headers()
            if head_only:
                return
            movie.seek(start)
            try:
                while length and (chunk := movie.read(min(length, 128 * 1024))):
                    self.wfile.write(chunk)
                    length -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def send_content(self, content, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        try:
            self.wfile.write(content)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        if self.path != "/api/speech":
            self.send_error(404)
            return
        host = self.headers.get("Host")
        if not host or self.headers.get("Origin") != f"http://{host}":
            self.send_error(403)
            return
        if self.headers.get_content_type() != "application/json":
            self.send_error(415)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 12000:
                raise ValueError
            request = json.loads(self.rfile.read(length))
            text, voice_id = request["text"], request["voice"]
            rate, pause_ms = float(request["rate"]), int(request["pause"])
            if not isinstance(text, str) or not text.strip() or len(text) > 2800:
                raise ValueError
            if not 0.75 <= rate <= 1.25 or not 0 <= pause_ms <= 1200:
                raise ValueError
            if voice_id not in [voice["id"] for voice in installed_voices()]:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            self.send_error(400, "Invalid voice, text, or playback settings")
            return

        paragraphs = [line.strip() for line in re.split(r"\n\s*\n", text) if line.strip()]
        try:
            content = narrate(voice_id, paragraphs, rate, pause_ms)
        except (OSError, RuntimeError, wave.Error, URLError):
            self.send_error(500, "Voice generation failed")
            return
        self.send_content(content, "audio/wav")

    def do_GET(self):
        route = urlsplit(self.path).path
        if route == "/api/voices":
            self.send_content(json.dumps(installed_voices()).encode(), "application/json")
            return
        voice_script = re.fullmatch(r"/manus/voice/([a-z0-9-]+)\.md", route)
        if voice_script:
            folder = self.server.project_root / "tests/fixtures/voice" / voice_script[1]
            if (folder / "script.json").is_file():
                self.send_content(voice_manuscript(folder), "text/plain; charset=utf-8")
            else:
                self.send_error(404)
            return
        entry = FILES.get(route)
        if route == "/api/films" or route.startswith(("/manus/", "/film/", "/voiceover/")):
            films, routes = film_catalog(self.server.project_root, self.server.production_manus)
            if route == "/api/films":
                for film in films:
                    if (self.server.project_root / "tests/fixtures/voice" / film["id"] / "script.json").is_file():
                        film["script"] = f"/manus/voice/{film['id']}.md"
                        film["subtitle"] = (film.get("subtitle") or "") + " · berättad"
                self.send_content(json.dumps(films).encode(), "application/json")
                return
            entry = routes.get(route)
        if entry is None:
            self.send_error(404)
            return
        path, content_type = entry
        if content_type.startswith(("video/", "audio/")):
            self.send_media(path, content_type)
            return
        try:
            content = path.read_bytes()
        except OSError:
            self.send_error(404)
            return
        self.send_content(content, f"{content_type}; charset=utf-8")

    def do_HEAD(self):
        route = urlsplit(self.path).path
        if route.startswith(("/film/", "/voiceover/")):
            _, routes = film_catalog(self.server.project_root, self.server.production_manus)
            if entry := routes.get(route):
                self.send_media(*entry, head_only=True)
                return
        self.send_error(404)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--project-root", type=Path, default=REPO)
    parser.add_argument("--production-manus", type=Path)
    options = parser.parse_args()
    with ThreadingHTTPServer((options.host, options.port), StudioHandler) as server:
        server.project_root = options.project_root.resolve()
        server.production_manus = (options.production_manus or REPO / "docs/manus/camcraft").resolve()
        print(f"http://{options.host}:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
