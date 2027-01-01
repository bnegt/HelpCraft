"""Record the SolidCraft "Christmas tree plugin" help movie from the real desktop app.

Runs inside the recording container (scripts/solidcraft-desktop-movie.sh): SolidCraft desktop is already
up on Xvfb :99 with --control 7801 and a fresh HOME (no plugins installed). This script starts ffmpeg
x11grab, then plays the manus (docs/manus/solidcraft/christmas-tree-plugin.md): real mouse clicks and
keystrokes (xdotool) for everything the viewer does, and checks over the control port after each step.
The timeline (cards, steps, captions, clicks) goes to <out>.events.json for burn.py.

  python movie.py /work/christmas-tree      # writes /work/christmas-tree.raw.mkv + .events.json
"""
import json, os, subprocess, sys, time
from mcp import Mcp

W, H, FPS = 1600, 1000, 25
DISPLAY = os.environ.get("DISPLAY", ":99")
PORT = 7801

# Where things are in SolidCraft 0.61.0's window at 1600 x 1000 (found by hand from screenshots).
NOTICE_OK = (1565, 856)          # the usage statistics notice on first start
PREFS = (1102, 17)               # the gear in the title bar
PREFS_PLUGINS = (425, 671)
INSTALL_URL = (771, 216)
URL_FIELD = (824, 483)
REVIEW = (921, 577)
INSTALL = (948, 646)
PREFS_OK = (1189, 805)
NAV_Z = (1538, 190)              # Z on the axis navigator: look from the top
FIT = (741, 924)                 # Fit in the view toolbar
TREE_BUTTON = (1176, 100)        # Model tab, Plugins group
FIELD = {                        # the Christmas tree dialog (SolidCraft 0.61.0 lists the fields A to Z)
    "branches": (1484, 371), "depth": (1484, 404), "droop": (1484, 437), "height": (1503, 491),
    "irregularity": (1484, 524), "needles": (1484, 557), "seed": (1484, 590), "star_size": (1499, 623),
    "stars": (1484, 677), "thickness": (1496, 710), "trunk_height": (1499, 764), "trunk_width": (1499, 797),
    "width": (1503, 830),
}
RUN = (1542, 918)
TREE_OUTLINE = (119, 394)        # Browser > Sketches > Tree outline, once the tree exists
EXPORT_DXF = (191, 480)          # in its right-click menu
REST = (1400, 650)               # a quiet spot in the viewport

REPO = "bnegt/solidcraft-christmas-tree"
SETTINGS = {"branches": 6, "droop": 70, "stars": 5, "seed": 4}


def xdo(*args):
    subprocess.run(["xdotool", *map(str, args)], check=True)


class Movie:
    def __init__(self, out, size=(W, H), m=None):
        self.out, self.events, self.checks, self.size = out, [], [], size
        if m is None:
            token = open(os.path.expanduser(f"~/.local/share/solidcraft/control/{PORT}.token")).read().strip()
            m = Mcp(addr=f"127.0.0.1:{PORT}", token=token)
        self.m = m
        self.ff = subprocess.Popen(
            ["ffmpeg", "-loglevel", "error", "-y", "-f", "x11grab", "-draw_mouse", "1", "-framerate", str(FPS),
             "-video_size", f"{size[0]}x{size[1]}", "-i", DISPLAY, "-c:v", "libx264", "-preset", "ultrafast", "-qp", "0",
             out + ".raw.mkv"], stdin=subprocess.PIPE)
        self.t0 = time.monotonic()
        time.sleep(0.5)

    def t(self):
        return round(time.monotonic() - self.t0, 2)

    # --- what the viewer sees -------------------------------------------------------------
    def card(self, kind, title, sub, secs):
        self.events.append({"kind": kind, "start": self.t(), "end": self.t() + secs, "text": title, "sub": sub})
        time.sleep(secs)

    def step(self, n, of, label):
        self.events.append({"kind": "step", "start": self.t(), "text": f"Step {n} of {of} · {label}"})

    def caption(self, text, sub="", secs=2.6):
        self.events.append({"kind": "caption", "start": self.t(), "text": text, "sub": sub})
        time.sleep(secs)

    def hide_caption(self):
        self.events.append({"kind": "caption", "start": self.t(), "text": "", "sub": ""})

    # --- what the viewer's hand does ------------------------------------------------------
    def glide(self, x, y, steps=28):
        pos = dict(l.split("=") for l in subprocess.run(["xdotool", "getmouselocation", "--shell"],
                                                         capture_output=True, text=True).stdout.split())
        x0, y0 = int(pos["X"]), int(pos["Y"])
        for i in range(1, steps + 1):
            f = i / steps
            f = f * f * (3 - 2 * f)
            xdo("mousemove", round(x0 + (x - x0) * f), round(y0 + (y - y0) * f))
            time.sleep(0.016)

    def click(self, xy, button=1, pause=0.45, after=0.8):
        self.glide(*xy)
        time.sleep(pause)
        self.events.append({"kind": "click", "start": self.t(), "x": xy[0], "y": xy[1]})
        xdo("click", button)
        time.sleep(after)

    def type(self, text):
        xdo("type", "--delay", 70, text)

    def set_field(self, name, value):
        self.click(FIELD[name], after=0.3)
        xdo("key", "ctrl+a")
        time.sleep(0.2)
        self.type(str(value))
        xdo("key", "Tab")
        time.sleep(1.2)  # the preview rebuilds

    # --- checks over the control port -----------------------------------------------------
    def check(self, what, ok, detail=""):
        self.checks.append({"check": what, "ok": bool(ok), "detail": detail})
        print(("ok   " if ok else "FAIL ") + what + (f": {detail}" if detail else ""), flush=True)

    def finish(self):
        self.events.append({"kind": "end", "start": self.t()})
        time.sleep(0.3)
        self.ff.communicate(b"q")
        json.dump({"size": list(self.size), "fps": FPS, "events": self.events, "checks": self.checks},
                  open(self.out + ".events.json", "w"), indent=1)


def christmas_tree(mv: Movie):
    N = 4
    mv.card("intro", "Christmas tree plugin",
            "Install a SolidCraft plugin from GitHub and make a tree to cut from a board", 5.0)

    mv.step(1, N, "Install the plugin")
    mv.caption("Plugins are installed in <b>Preferences</b>", "the gear at the top", 1.6)
    mv.click(PREFS)
    mv.caption("Open <b>Plugins</b>", "", 1.2)
    mv.click(PREFS_PLUGINS)
    mv.caption("Click <b>Install from URL…</b>", "a plugin is a .zip from a GitHub release", 1.8)
    mv.click(INSTALL_URL)
    mv.caption("Type the GitHub repository", REPO, 1.0)
    mv.click(URL_FIELD, after=0.3)
    mv.type(REPO)
    time.sleep(0.6)
    mv.caption("<b>Review package</b> downloads the latest release", "nothing is installed yet", 1.6)
    mv.click(REVIEW, after=0.5)
    time.sleep(3.0)
    mv.caption("Check what it asks for before you install",
               "Christmas Tree 0.1.1 · 3 SolidCraft commands · no files, no network", 4.0)
    mv.click(INSTALL, after=1.5)
    tools = mv.m.cmd("plugin.tools")
    names = [t["name"] for t in tools.get("tools", [])]
    mv.check("plugin installed", "christmas-tree.tree" in names, ", ".join(names))
    mv.caption("Installed: <b>Christmas Tree 0.1.1</b>", "it can be switched off or removed here", 2.4)
    mv.click(PREFS_OK, after=1.0)

    mv.step(2, N, "Open the plugin")
    mv.caption("The tree lies flat, so look from the top", "click <b>Z</b> on the axis navigator", 1.4)
    mv.click(NAV_Z, after=1.2)
    mv.caption("The plugin is in the <b>Model</b> tab, under <b>Plugins</b>", "", 1.6)
    mv.click(TREE_BUTTON, after=0.5)
    mv.glide(*REST)
    time.sleep(2.0)
    mv.caption("A dialog with a live preview", "the default tree: 600 mm tall, 360 mm wide, from a 6 mm board", 3.6)

    mv.step(3, N, "Shape the tree")
    mv.caption("<b>Branches per side</b>: 6", "fewer, bigger branches", 0.8)
    mv.set_field("branches", SETTINGS["branches"])
    mv.glide(*REST); time.sleep(1.6)
    mv.caption("<b>Droop</b>: 70 %", "how far the branch tips hang", 0.8)
    mv.set_field("droop", SETTINGS["droop"])
    mv.glide(*REST); time.sleep(1.6)
    mv.caption("<b>Stars</b>: 5", "four-point cut-outs; fewer are made if they do not fit", 0.8)
    mv.set_field("stars", SETTINGS["stars"])
    mv.glide(*REST); time.sleep(1.6)
    mv.caption("<b>Variation number</b>: 4", "the same settings, another tree", 0.8)
    mv.set_field("seed", SETTINGS["seed"])
    mv.glide(*REST); time.sleep(2.0)
    mv.caption("Height, width and <b>Board thickness</b> set the size",
               "Trunk height 0 gives a flat foot to stand on", 3.0)
    mv.caption("Click <b>Run</b>", "", 1.0)
    mv.click(RUN, after=2.5)

    d = mv.m.call("inspect_design", sketches=False, timeline="summary")
    bodies = d.get("bodies", [])
    sk = [s for s in d.get("sketches", []) if s.get("name") == "Tree outline"]
    if bodies:
        lo, hi = bodies[0]["bbox"]["min"], bodies[0]["bbox"]["max"]
        size = [round(hi[i] - lo[i], 2) for i in range(3)]
    else:
        size = None
    mv.check("one closed body", len(bodies) == 1 and bodies[0].get("closed"), str(len(bodies)))
    mv.check("360 x 600 x 6 mm", size == [360, 600, 6], str(size))
    mv.check("Tree outline sketch", len(sk) == 1, str(sk[:1]))
    mv.check("outline plus five stars", bool(sk) and sk[0].get("profiles") == 1 + SETTINGS["stars"],
             str(sk[0].get("profiles") if sk else None))
    mv.check("timeline: sketch + extrude", [f["type"] for f in d.get("timeline", [])] == ["Sketch", "ExtrudeFeature"],
             str([f["type"] for f in d.get("timeline", [])]))

    mv.step(4, N, "The result")
    mv.caption("<b>Run</b> made a sketch and an extrude", "Body1 and the sketch Tree outline, 360 × 600 × 6 mm", 1.4)
    mv.click(FIT, after=0.3)
    mv.glide(*REST)
    time.sleep(2.4)
    mv.caption("To cut it on a CNC, export the outline", "right-click <b>Tree outline</b>", 1.2)
    mv.click(TREE_OUTLINE, button=3, after=0.6)
    mv.glide(EXPORT_DXF[0], EXPORT_DXF[1])
    mv.caption("<b>Export DXF…</b> saves it with true arcs and lines",
               "the router bit rounds the inner corners to its own radius", 3.6)
    xdo("key", "Escape")
    r = mv.m.cmd("sketch.export_dxf", sketch="Tree outline")
    dxf = r if isinstance(r, str) else json.dumps(r)
    mv.check("DXF export", "ENTITIES" in dxf and ("ARC" in dxf or "LWPOLYLINE" in dxf), f"{len(dxf)} chars")
    mv.glide(*REST)
    mv.caption("Each Run adds a new tree at the origin", "move one before you make the next", 2.6)
    mv.hide_caption()
    mv.card("outro", "Merry Christmas", "The plugin: github.com/" + REPO, 4.5)


if __name__ == "__main__":
    out = sys.argv[1]
    xdo("mousemove", *NOTICE_OK, "click", 1)          # dismiss the usage statistics notice
    time.sleep(0.5)
    wid = subprocess.run(["xdotool", "search", "--name", "SolidCraft"], capture_output=True, text=True).stdout.split()[0]
    xdo("windowfocus", "--sync", wid)                  # no window manager: give it keyboard focus
    xdo("mousemove", *REST)
    mv = Movie(out)
    try:
        christmas_tree(mv)
    finally:
        mv.finish()
    sys.exit(0 if all(c["ok"] for c in mv.checks) else 1)
