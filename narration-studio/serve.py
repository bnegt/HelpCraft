"""Serve the manuscript studio and the two project manuscripts on localhost."""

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
VOICE_DIR = STUDIO.parent / "out" / "narration-voices"
PIPER_LOCK = Lock()
PIPER_VOICES = {}
VOICE_CHOICES = (
    {"id": "en_US-lessac-medium", "name": "Lessac", "lang": "en-US"},
    {"id": "en_GB-alba-medium", "name": "Alba", "lang": "en-GB"},
)
MANUSCRIPTS = STUDIO.parent / "docs" / "manus" / "camcraft"
VOICE_SCRIPTS = STUDIO.parent / "tests" / "fixtures" / "voice"
# Kokoro-FastAPI (docker container kokoro-tts): its English voices join the list while it answers.
KOKORO_URL = os.environ.get("KOKORO_URL", "http://127.0.0.1:8880/v1").rstrip("/")
KOKORO_RATE = 24000
KOKORO_CACHE = {"at": 0.0, "voices": []}
FILES = {
    "/": (STUDIO / "index.html", "text/html"),
    "/app.css": (STUDIO / "app.css", "text/css"),
    "/app.js": (STUDIO / "app.js", "text/javascript"),
    "/manus/roughing.md": (MANUSCRIPTS / "3d-rough-finish" / "README.md", "text/plain"),
    "/manus/tooling.md": (MANUSCRIPTS / "cnc-tooling" / "README.md", "text/plain"),
}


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


def voice_manuscript(name):
    """A narrated movie's script.json (scripts/voice-clips.cjs) as a manuscript: one chapter per clip,
    timed by its clip when there is one."""
    folder = VOICE_SCRIPTS / name
    script = json.loads((folder / "script.json").read_text())
    durations_file = folder / "durations.json"
    durations = json.loads(durations_file.read_text()) if durations_file.is_file() else {}
    clock, lines = 0.0, [f"# {name}", ""]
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
        port = self.server.server_port
        if self.headers.get("Origin") not in {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}:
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
        if voice_script and (VOICE_SCRIPTS / voice_script[1] / "script.json").is_file():
            self.send_content(voice_manuscript(voice_script[1]), "text/plain; charset=utf-8")
            return
        entry = FILES.get(route)
        if entry is None:
            self.send_error(404)
            return
        path, content_type = entry
        try:
            content = path.read_bytes()
        except OSError:
            self.send_error(404)
            return
        self.send_content(content, f"{content_type}; charset=utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    options = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", options.port), StudioHandler) as server:
        print(f"http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
