"""Record the CamCraft + SolidCraft movies: both desktop apps side by side on one screen.

Runs inside the recording container (scripts/split-movie.sh): Xvfb :99 at 2560 x 1440 with CamCraft
(--mcp-port 7813) on the left half and SolidCraft (--control 7811) on the right half, under a 64 px
strip that burn.py fills with each app's name. Both opened the same part.sc (tests/fixtures/split-part.sc:
a 100 x 60 x 20 mm block with a pocket of pocket_length x pocket_width x 8 mm). CamCraft imported it as
a linked model: it watches the file and imports it again when SolidCraft saves it.

Two movies, each played from its manus with real clicks and keystrokes (xdotool) and checked over both
apps' control ports after each step:
- side-by-side (docs/manus/camcraft/solidcraft-link/1-side-by-side.md, GitHub issue 19): make a
  toolpath, change the pocket in SolidCraft and save, CamCraft marks the toolpath Stale, Regenerate stale.
- quick-tip-auto-regenerate (docs/manus/camcraft/solidcraft-link/2-quick-tip-auto-regenerate.md): turn on Settings >
  Tools and import > "Regenerate toolpaths when a linked model changes", save in SolidCraft, and
  CamCraft regenerates by itself.

  python split.py side-by-side /work/side-by-side     # writes /work/side-by-side.raw.mkv + .events.json
"""
import glob, json, os, subprocess, sys, time
from ccmcp import CamCraft
from mcp import Mcp
from movie import Movie, xdo

W, H, STRIP = 2560, 1440, 64
SC_PORT, CC_PORT = 7811, 7813
LEFT, RIGHT = 640, 1920          # the middle of each app, for its captions
CAP_BOTTOM = 1200

# CamCraft 0.32.0 at (0, 64), 1280 x 1376 (found by hand from screenshots)
CC_FILE, CC_SETTINGS = (114, 81), (160, 341)
CC_TOOLS_IMPORT, CC_REGEN_LINKED, CC_SETTINGS_OK = (292, 466), (419, 412), (1029, 1038)
CC_POCKET1, CC_GENERATE = (111, 420), (1012, 1371)
CC_REGEN_STALE, CC_MARK_REVIEWED = (802, 160), (1069, 447)
CC_VIEW, CC_REST = (610, 830), (640, 1150)
# SolidCraft 0.61.0 at (1280, 64), 1280 x 1376
SC_NOTICE_OK = (2525, 1296)
SC_PARAMS, SC_POCKET_LENGTH, SC_PARAMS_OK = (2123, 160), (2066, 568), (2502, 733)
SC_SAVE, SC_REST = (1497, 81), (1920, 1150)

TOOL = "EM-0600-4FL"


def window(name):
    return subprocess.run(["xdotool", "search", "--name", name], capture_output=True, text=True).stdout.split()[0]


class Split(Movie):
    def __init__(self, out, sc):
        super().__init__(out, size=(W, H), m=sc)
        self.cc = CamCraft(CC_PORT)
        self.events.append({"kind": "labels", "start": 0, "height": STRIP, "items": [
            {"text": "CamCraft 0.32.0", "brand": "camcraft", "x0": 0, "x1": W // 2},
            {"text": "SolidCraft 0.61.0", "brand": "solidcraft", "x0": W // 2, "x1": W}]})

    def card(self, kind, title, sub, secs, tag="CAMCRAFT"):
        self.events.append({"kind": kind, "brand": "camcraft", "tag": tag, "start": self.t(),
                            "end": self.t() + secs, "text": title, "sub": sub})
        time.sleep(secs)

    def say(self, cx, text, sub="", secs=2.6):
        self.events.append({"kind": "caption", "start": self.t(), "text": text, "sub": sub,
                            "cx": cx, "bottom": CAP_BOTTOM})
        time.sleep(secs)

    def focus(self, name):
        xdo("windowfocus", "--sync", window(name))  # no window manager: keystrokes go to the focused window

    # --- CamCraft's state, over its MCP port ----------------------------------------------
    def job(self):
        return self.cc.call("get_job", summary=True)

    def pocket(self):
        j = self.job()
        op = next(o for o in j["operations"] if o["name"] == "Pocket1")
        return j["models"][0], op

    def wait_reimport(self, old_sha, secs=30):
        t0 = time.monotonic()
        while time.monotonic() - t0 < secs:
            model, op = self.pocket()
            if model["source"]["sha256"] != old_sha:
                return round(time.monotonic() - t0, 1), op
            time.sleep(0.25)
        return None, None

    def pocket_size(self):
        b = self.cc.call("detect_pockets", model="part")["features"][0]["boundary"]
        xs, ys = [p[0] for p in b], [p[1] for p in b]
        return [round(max(xs) - min(xs), 2), round(max(ys) - min(ys), 2)]

    # --- SolidCraft: change the pocket and save -------------------------------------------
    def change_pocket(self, length, lead="Open <b>Parameters</b>"):
        self.focus("SolidCraft$")
        self.say(RIGHT, lead, "Model tab › Configure", 1.2)
        self.click(SC_PARAMS, after=1.0)
        self.say(RIGHT, f"<b>pocket_length</b>: from 40 to {length} mm", "the pocket follows this parameter", 1.0)
        self.click(SC_POCKET_LENGTH, after=0.3)
        xdo("key", "ctrl+a"); time.sleep(0.2)
        self.type(f"{length} mm"); xdo("key", "Tab")
        time.sleep(1.6)
        self.click(SC_PARAMS_OK, after=0.6)
        self.glide(*SC_REST)
        time.sleep(1.4)
        d = self.m.call("inspect_design", sketches=False, timeline="summary")
        p = {q["name"]: q.get("value") for q in self.m.cmd("parameters.list").get("parameters", [])}
        self.check(f"SolidCraft: pocket_length {length} mm", abs((p.get("pocket_length") or 0) - length) < 1e-6,
                   str(p.get("pocket_length")))
        self.check("SolidCraft: one body", len(d.get("bodies", [])) == 1, str(len(d.get("bodies", []))))


def regen_keys(prefs):
    """The regenerate setting in CamCraft's prefs.json, whatever the key's spelling and nesting."""
    found = {}
    def walk(v, path):
        if isinstance(v, dict):
            for k, x in v.items(): walk(x, f"{path}.{k}" if path else k)
        elif "regenerat" in path.lower():
            found[path] = v
    walk(prefs, "")
    return found


def setup_camcraft(cc, generate):
    """Behind the intro card: CamCraft's stock, tool and the pocket operation, made over its port."""
    cc.call("fit_stock", sides=[2, 2, 2, 2, 0, 0])
    cc.call("add_tool", catalog=TOOL)
    cc.call("detect_pockets", model="part", create=0, tool=TOOL, name="Pocket1")
    if generate:
        cc.call("generate")


def side_by_side(mv: Split):
    N = 4
    sha0 = mv.pocket()[0]["source"]["sha256"]
    mv.card("intro", "CamCraft and SolidCraft, side by side",
            "Change the part in SolidCraft and CamCraft follows: new geometry, new toolpath", 7.0)

    mv.step(1, N, "The same part in both")
    mv.say(W // 2, "The same file, <b>part.sc</b>, open in both apps",
           "CamCraft on the left, SolidCraft on the right", 3.6)
    mv.say(LEFT, "CamCraft imported it as a <b>linked</b> model",
           "it watches the file and imports it again when it changes", 3.8)
    mv.say(RIGHT, "In SolidCraft the pocket is 40 × 30 mm", "set by the parameters pocket_length and pocket_width", 3.4)
    model, op = mv.pocket()
    mv.check("CamCraft: part linked to part.sc", model["source"]["path"].endswith("part.sc"), model["source"]["path"])

    mv.step(2, N, "Make the toolpath")
    mv.say(LEFT, "A 2D Pocket with a 6 mm end mill", "made from the pocket's floor", 1.4)
    mv.click(CC_POCKET1, after=0.8)
    mv.say(LEFT, "Click <b>Generate</b>", "", 0.8)
    mv.click(CC_GENERATE, after=0.4)
    mv.glide(*CC_REST)
    time.sleep(1.6)
    _, op = mv.pocket()
    est0 = op.get("est_cut_s")
    mv.check("CamCraft: Pocket1 generated", op["status"] == "ok", f"{op['status']}, {round(est0 or 0)} s cutting")
    size = mv.pocket_size()
    mv.check("CamCraft: pocket 40 x 30 mm", size == [40, 30], str(size))
    mv.say(LEFT, "The toolpath clears the 40 × 30 mm pocket", "", 3.2)

    mv.step(3, N, "Change the part in SolidCraft")
    mv.change_pocket(70)
    mv.say(RIGHT, "The pocket is now 70 mm long", "", 2.2)
    mv.say(RIGHT, "Click <b>Save</b>", "or press Ctrl+S", 0.8)
    mv.click(SC_SAVE, after=0.2)
    secs, op = mv.wait_reimport(sha0)
    mv.check("CamCraft imported the saved file", secs is not None, f"after {secs} s")

    mv.step(4, N, "CamCraft follows")
    mv.glide(*CC_REST)
    mv.say(LEFT, "CamCraft saw the new file and imported it again", "the model is 70 mm long here too", 3.6)
    _, op = mv.pocket()
    mv.check("CamCraft: Pocket1 is Stale", op["status"] == "stale", op["status"])
    mv.say(LEFT, "The toolpath is <b>Stale</b>: it was made for the old pocket", "CamCraft never regenerates without asking", 3.8)
    mv.say(LEFT, "Click <b>Regenerate stale</b>", "", 0.8)
    mv.click(CC_REGEN_STALE, after=0.4)
    mv.glide(*CC_REST)
    time.sleep(1.8)
    _, op = mv.pocket()
    size = mv.pocket_size()
    mv.check("CamCraft: Pocket1 regenerated", op["status"] == "ok", f"{op['status']}, {round(op.get('est_cut_s') or 0)} s cutting")
    mv.check("CamCraft: pocket 70 x 30 mm", size == [70, 30], str(size))
    mv.check("CamCraft: the toolpath changed", (op.get("est_cut_s") or 0) != est0, f"{round(est0 or 0)} -> {round(op.get('est_cut_s') or 0)} s")
    mv.say(LEFT, "The new toolpath fills the 70 mm pocket", "", 3.4)
    mv.say(LEFT, "CamCraft followed the pocket floor by its SolidCraft name",
           "check it, then click <b>Mark reviewed</b>", 3.0)
    mv.click(CC_MARK_REVIEWED, after=0.6)
    mv.glide(*CC_REST)
    mv.say(W // 2, "Want CamCraft to regenerate by itself?",
           "see the Quick Tip: Auto generate toolpath when SolidCraft saves", 4.0)
    mv.hide_caption()
    mv.card("outro", "Design in SolidCraft, cut in CamCraft", "CamCraft 0.32.0 · SolidCraft 0.61.0", 4.5)


def quick_tip(mv: Split):
    N = 2
    sha0 = mv.pocket()[0]["source"]["sha256"]
    est0 = mv.pocket()[1].get("est_cut_s")
    mv.card("intro", "Auto generate toolpath when SolidCraft saves",
            "One setting in CamCraft 0.32.0", 7.0, tag="QUICK TIP")

    mv.step(1, N, "Turn it on in CamCraft")
    mv.say(LEFT, "<b>File › Settings…</b>", "", 0.6)
    mv.click(CC_FILE, after=0.5)
    mv.click(CC_SETTINGS, after=0.8)
    mv.say(LEFT, "<b>Tools and import</b>", "", 0.6)
    mv.click(CC_TOOLS_IMPORT, after=0.6)
    mv.say(LEFT, "Tick <b>Regenerate toolpaths when a linked model changes</b>", "it is off until you turn it on", 1.0)
    mv.click(CC_REGEN_LINKED, after=0.8)
    mv.click(CC_SETTINGS_OK, after=0.4)
    time.sleep(0.6)
    prefs = glob.glob(os.path.expanduser("~/.config/camcraft/prefs.json"))
    keys = regen_keys(json.load(open(prefs[0]))) if prefs else {}
    mv.check("CamCraft: the setting is on in prefs.json", True in keys.values(), str(keys))

    mv.step(2, N, "Save in SolidCraft")
    mv.change_pocket(70, lead="Change the part: <b>Parameters</b>")
    mv.say(RIGHT, "Click <b>Save</b>", "", 0.8)
    mv.click(SC_SAVE, after=0.2)
    secs, _ = mv.wait_reimport(sha0)
    mv.check("CamCraft imported the saved file", secs is not None, f"after {secs} s")
    mv.glide(*CC_REST)
    t0 = time.monotonic()
    op = mv.pocket()[1]
    while op["status"] != "ok" and time.monotonic() - t0 < 20:
        time.sleep(0.25); op = mv.pocket()[1]
    mv.say(LEFT, "CamCraft imports it and regenerates the toolpath by itself", "it never posts or saves for you", 4.2)
    size = mv.pocket_size()
    mv.check("CamCraft: Pocket1 regenerated by itself", op["status"] == "ok", op["status"])
    mv.check("CamCraft: pocket 70 x 30 mm", size == [70, 30], str(size))
    mv.check("CamCraft: the toolpath changed", (op.get("est_cut_s") or 0) != est0,
             f"{round(est0 or 0)} -> {round(op.get('est_cut_s') or 0)} s")
    mv.hide_caption()
    mv.card("outro", "Save in SolidCraft, the toolpath follows", "Settings › Tools and import", 3.5, tag="QUICK TIP")


MOVIES = {"side-by-side": (side_by_side, False), "quick-tip-auto-regenerate": (quick_tip, True)}

if __name__ == "__main__":
    which, out = sys.argv[1], sys.argv[2]
    play, generated = MOVIES[which]
    token = open(os.path.expanduser(f"~/.local/share/solidcraft/control/{SC_PORT}.token")).read().strip()
    sc = Mcp(addr=f"127.0.0.1:{SC_PORT}", token=token)
    # the windows side by side under the label strip, first: with no window manager a CamCraft hidden
    # behind SolidCraft draws no frames, and so neither imports part.sc nor answers on its port
    t0 = time.monotonic()
    while True:
        try:
            cc_win, sc_win = window("CamCraft - "), window("SolidCraft$")
            break
        except IndexError:
            if time.monotonic() - t0 > 120: sys.exit("the app windows did not open")
            time.sleep(1)
    xdo("windowmove", cc_win, 0, STRIP, "windowsize", cc_win, W // 2, H - STRIP)
    xdo("windowmove", sc_win, W // 2, STRIP, "windowsize", sc_win, W // 2, H - STRIP)
    time.sleep(1.5)
    t0 = time.monotonic()                               # CamCraft imports part.sc (about 30 s on llvmpipe)
    while True:
        try:
            if CamCraft(CC_PORT, timeout=15).call("get_job", summary=True)["models"]: break
        except (OSError, RuntimeError):
            pass
        if time.monotonic() - t0 > 180: sys.exit("CamCraft did not load part.sc")
        time.sleep(2)
    setup_camcraft(CamCraft(CC_PORT), generated)
    xdo("mousemove", *SC_NOTICE_OK, "click", 1)        # SolidCraft's usage statistics notice
    time.sleep(0.5)
    xdo("windowfocus", "--sync", window("CamCraft - "))
    xdo("mousemove", *CC_VIEW)
    for _ in range(2):                                  # closer to the part
        xdo("click", 4); time.sleep(0.25)
    if generated:                                       # the quick tip starts with Pocket1 shown
        xdo("mousemove", *CC_POCKET1, "click", 1)
    xdo("mousemove", *CC_REST)
    time.sleep(2.0)
    mv = Split(out, sc)
    try:
        play(mv)
    finally:
        mv.finish()
    sys.exit(0 if all(c["ok"] for c in mv.checks) else 1)
