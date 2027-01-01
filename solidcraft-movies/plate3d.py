"""Record the CamCraft movie "3D roughing and finishing" (GitHub issue 21) from the desktop app.

Runs inside the recording container (scripts/plate3d-movie.sh): Xvfb :99 at 1920 x 1080 with CamCraft 0.32.0
(--mcp-port 7843) alone, full screen, opening a fresh copy of tests/fixtures/sample-plate.sc (SolidCraft
0.66.0's Sample Plate, saved as a file). The manus is docs/manus/camcraft/3d-rough-finish/; this plays it with
real clicks and keystrokes (xdotool), in three chapters:

1. 3D adaptive roughing per level: 3D Pocket, the error with Source = Stock, Source = the model, Adaptive.
2. Finishing with a flat end mill: 3D Finish refuses Parallel with it; Waterline at a stated stepdown for
   the walls, then a 3D Pocket (Offset rings, rest roughing) for the floor.
3. Finishing with a ball nose: 3D Finish Parallel, the default.

Behind the intro card CamCraft gets its stock (the part's box) and three tools over its MCP port. While the
movie plays this script only reads CamCraft's log (each Generate writes a line there): every MCP call shows
a toast in CamCraft's window. The checks over the MCP port run at the end, behind the outro card.

  python plate3d.py /work/3d-rough-finish     # writes /work/3d-rough-finish.raw.mkv + .events.json
"""
import json, os, re, subprocess, sys, time
from ccmcp import CamCraft
from movie import Movie, xdo

W, H = 1920, 1080
PORT = 7843
LOG = "/work/cc.log"
CX, CAP_BOTTOM = 926, 330            # captions at the top of the viewport, under the step badge
BADGE = (926, 186)                   # the step badge, top middle of the viewport

# CamCraft 0.32.0 full screen at 1920 x 1080 (found by hand from screenshots). The Issues panel opens at the first
# failed Generate and stays open: from then on the foot of the Properties pane (Generate, Apply) is higher.
TAB_3D = (195, 53)
NEW_POCKET, NEW_FINISH = (44, 95), (109, 95)
TOOL, TOOL_EM08 = (1810, 234), (1830, 280)            # the Tool list: BN-0600, EM-0800-4FL, EM-1200-2FL
SOURCE, SOURCE_MODEL = (1785, 278), (1788, 323)       # the Source list: Stock, sample-plate
STATUS = (1700, 322)                                  # the status line under Setup: opens the notes
HEIGHTS, PASSES = (1740, 353), (1806, 353)
GENERATE_FIRST = (1652, 1012)                         # before the Issues panel opens
GENERATE, APPLY = (1652, 833), (1711, 833)
# 3D Pocket, Heights
P_BOTTOM_OFFSET, P_STEPDOWN = (1862, 701), (1835, 805)
# 3D Pocket, Passes (Strategy Auto: Stepover, Stock to leave, Strategy, ...; Adaptive and Offset rings drop Stepover)
P_STOCK_TO_LEAVE_AUTO, P_STRATEGY_AUTO = (1840, 493), (1823, 524)
P_ADAPTIVE, P_OFFSET_RINGS = (1815, 590), (1815, 633)
P_STOCK_TO_LEAVE, P_OPTIMAL_LOAD = (1840, 462), (1840, 524)
P_REST_ROUGHING = (1785, 617)                         # with Offset rings
# 3D Finish
F_PATTERN, F_WATERLINE = (1820, 462), (1812, 486)
F_STEPDOWN_AUTO = (1785, 572)                         # with Waterline
F_BOTTOM_OFFSET = (1870, 676)
VIEW, REST = (925, 560), (1100, 700)

ROUGH, WALLS, FLOOR, BALL = "3D Pocket1", "3D Finish1", "3D Pocket2", "3D Finish2"
TOOLS = ["EM-1200-2FL", "EM-0800-4FL", "BN-0600"]


def window():
    return subprocess.run(["xdotool", "search", "--name", "CamCraft"], capture_output=True, text=True).stdout.split()[0]


class Plate(Movie):
    def __init__(self, out):
        super().__init__(out, size=(W, H), m=False)
        self.log_at = os.path.getsize(LOG)

    def card(self, kind, title, sub, secs, tag="CAMCRAFT"):
        self.events.append({"kind": kind, "brand": "camcraft", "tag": tag, "start": self.t(),
                            "end": self.t() + secs, "text": title, "sub": sub})
        time.sleep(secs)

    def step(self, n, of, label):
        self.events.append({"kind": "step", "start": self.t(), "text": f"Step {n} of {of} · {label}",
                            "x": BADGE[0], "y": BADGE[1]})

    def finish(self):
        """The movie ends with the outro card, before the checks (which take a few seconds) ran."""
        if getattr(self, "end_at", None) is not None:
            self.events.append({"kind": "end", "start": self.end_at})
            time.sleep(0.3)
            self.ff.communicate(b"q")
            json.dump({"size": list(self.size), "fps": 25, "events": self.events, "checks": self.checks},
                      open(self.out + ".events.json", "w"), indent=1)
        else:
            super().finish()

    def say(self, text, sub="", secs=2.6):
        self.events.append({"kind": "caption", "start": self.t(), "text": text, "sub": sub,
                            "cx": CX, "bottom": CAP_BOTTOM})
        time.sleep(secs)

    def field(self, xy, value):
        """Click a number field, replace its value and press Enter."""
        self.click(xy, after=0.3)
        xdo("key", "ctrl+a"); time.sleep(0.15)
        self.type(str(value)); time.sleep(0.2)
        xdo("key", "Return")
        time.sleep(0.9)

    def pick(self, box, item, after=0.9):
        self.click(box, after=0.7)
        self.click(item, after=after)

    # --- CamCraft's log: what each Generate did, without a call on the MCP port ---------------
    def wait_log(self, op, secs=180):
        """The next 'generated' or 'generation refused' line for op; returns it (or None)."""
        t0 = time.monotonic()
        pat = re.compile(r"generate\{op=" + re.escape(op) + r"\}.*?(generated kind=.*|generation refused: .*)")
        while time.monotonic() - t0 < secs:
            with open(LOG, errors="replace") as f:
                f.seek(self.log_at)
                text = re.sub(r"\x1b\[[0-9;]*m", "", f.read())
            m = pat.search(text)
            if m:
                self.log_at += len(text[:m.end()].encode())
                return m.group(1)
            time.sleep(0.3)
        return None

    def generate(self, op, cut_after=None, tail=2.0, at=GENERATE):
        """Click Generate and wait for CamCraft to finish; a long wait is cut from the movie after cut_after s."""
        self.click(at, after=0.2)
        self.glide(*REST)
        t0 = self.t()
        line = self.wait_log(op)
        done = self.t()
        if cut_after is not None and done - t0 > cut_after + tail:
            self.events.append({"kind": "cut", "start": t0 + cut_after, "end": done - tail})
        time.sleep(1.2)
        return line or "no log line"


def play(mv: Plate):
    N = 3
    mv.card("intro", "3D roughing and finishing",
            "Adaptive roughing per level, finishing with a flat end mill, and with a ball nose", 7.0)
    log = {}

    # ---- 1. adaptive roughing --------------------------------------------------------------------
    mv.step(1, N, "Adaptive roughing per level")
    mv.say("The <b>Sample Plate</b> from SolidCraft, opened in CamCraft",
           "a plate 80 × 50 × 8 mm with a Ø24 boss up to Z 22; the stock is the part's box", 4.0)
    mv.say("Three tools: Ø12 and Ø8 flat end mills, a Ø6 ball nose", "", 2.6)
    mv.say("<b>3D › 3D Pocket</b>", "roughing, level by level", 1.0)
    mv.click(NEW_POCKET, after=1.2)
    mv.glide(*REST)
    mv.say("A new 3D Pocket starts with <b>Source: Stock</b>", "it then takes the stock itself as the part", 3.0)
    mv.say("Click <b>Generate</b>", "", 0.8)
    log["stock"] = mv.generate(ROUGH, at=GENERATE_FIRST)
    mv.say("“nothing to cut: the model fills the pocket at every level”",
           "the error you get: with Source Stock there is nothing to take away", 4.6)
    mv.say("Set <b>Source</b> to the model, <b>sample-plate</b>", "the part CamCraft has to leave", 1.2)
    mv.pick(SOURCE, SOURCE_MODEL)
    mv.say("<b>Passes › Strategy: Adaptive</b>", "constant load: the tool never takes more than its share", 1.2)
    mv.click(PASSES, after=0.8)
    mv.pick(P_STRATEGY_AUTO, P_ADAPTIVE)
    mv.say("<b>Optimal load</b>: 30 % of the tool's diameter", "the width of cut; the default is 14.64 %", 1.2)
    mv.field(P_OPTIMAL_LOAD, 30)
    mv.say("<b>Stock to leave</b>: 0.3 mm", "for the finishing passes", 1.0)
    mv.field(P_STOCK_TO_LEAVE, 0.3)
    mv.say("<b>Heights › Bottom Z</b>: Bottom of model + 8 mm", "Z 8, the top of the plate", 1.2)
    mv.click(HEIGHTS, after=0.8)
    mv.field(P_BOTTOM_OFFSET, 8)
    mv.say("<b>Stepdown</b>: 4 mm", "one level every 4 mm", 1.0)
    mv.field(P_STEPDOWN, 4)
    mv.say("Click <b>Generate</b>", "planning Adaptive takes a while: the wait is cut", 1.0)
    log["rough"] = mv.generate(ROUGH, cut_after=2.5)
    mv.say("Adaptive, level by level: Z 18, 14, 10 and 8.3",
           "spirals and open fronts that hold the load, around the boss", 4.2)
    mv.click(STATUS, after=1.0)
    mv.glide(*REST)
    mv.say("One warning: one area <b>fell back to Offset rings</b>",
           "CamCraft says so whenever Adaptive cannot hold the load, and why", 4.4)
    mv.say("Why a Ø12 end mill at 30 %?",
           "at 14.64 %, or with the Ø8, Adaptive fell back to Offset rings on every level", 4.6)
    mv.click(STATUS, after=0.6)

    # ---- 2. flat end mill finishing --------------------------------------------------------------
    mv.step(2, N, "Finishing with a flat end mill")
    mv.say("<b>3D › 3D Finish</b>", "it starts with the ball nose and the Parallel pattern", 1.2)
    mv.click(NEW_FINISH, after=1.2)
    mv.say("<b>Tool</b>: the Ø8 flat end mill", "", 0.8)
    mv.pick(TOOL, TOOL_EM08, after=1.4)
    mv.glide(*REST)
    mv.say("Refused: <b>Parallel</b> cuts with a ball nose",
           "a flat end mill or a bull nose cuts the Waterline pattern only", 4.6)
    mv.say("<b>Passes › Pattern: Waterline</b>", "level cuts round the walls", 1.0)
    mv.click(PASSES, after=0.8)
    mv.pick(F_PATTERN, F_WATERLINE)
    mv.say("<b>Stepdown</b>: untick Auto; 0.5 mm", "with a flat end mill the stepdown must be stated", 1.4)
    mv.click(F_STEPDOWN_AUTO, after=0.8)
    mv.say("Click <b>Apply</b>, then pick the Ø8 end mill", "changing the tool drops edits that are not applied", 1.4)
    mv.click(APPLY, after=0.8)
    mv.pick(TOOL, TOOL_EM08, after=1.0)
    mv.say("<b>Source</b>: sample-plate · <b>Bottom Z</b>: + 8 mm", "", 1.0)
    mv.pick(SOURCE, SOURCE_MODEL)
    mv.click(HEIGHTS, after=0.8)
    mv.field(F_BOTTOM_OFFSET, 8)
    mv.say("Click <b>Generate</b>", "", 0.8)
    log["walls"] = mv.generate(WALLS, cut_after=2.0)
    mv.say("Waterlines every 0.5 mm down the boss wall",
           "the Ø12 bore too: Waterline follows every wall of the model", 4.4)
    mv.say("The floor: a <b>3D Pocket</b> with the Ø8", "one level at Z 8 that leaves nothing", 1.4)
    mv.click(NEW_POCKET, after=1.2)
    mv.pick(TOOL, TOOL_EM08)
    mv.pick(SOURCE, SOURCE_MODEL)
    mv.say("<b>Bottom Z</b> + 8 mm, <b>Stepdown</b> 14 mm", "one level: from Z 22 straight to Z 8", 1.2)
    mv.click(HEIGHTS, after=0.8)
    mv.field(P_BOTTOM_OFFSET, 8)
    mv.field(P_STEPDOWN, 14)
    mv.say("<b>Strategy: Offset rings</b>, tick <b>Rest roughing</b>",
           "Stock to leave stays 0: only what the roughing left is cut", 1.4)
    mv.click(PASSES, after=0.8)
    mv.pick(P_STRATEGY_AUTO, P_OFFSET_RINGS)
    mv.click(P_REST_ROUGHING, after=0.8)
    mv.say("Click <b>Generate</b>", "", 0.8)
    log["floor"] = mv.generate(FLOOR, cut_after=2.0)
    mv.say("Rings at Z 8 take the last 0.3 mm off the floor", "a flat end mill leaves a flat floor", 4.0)

    # ---- 3. ball nose finishing ------------------------------------------------------------------
    mv.step(3, N, "Finishing with a ball nose")
    mv.say("<b>3D › 3D Finish</b> again, with the Ø6 ball nose", "Parallel, its default pattern", 1.2)
    mv.click(NEW_FINISH, after=1.2)
    mv.say("<b>Source</b>: sample-plate · <b>Bottom Z</b>: + 8 mm", "", 1.0)
    mv.pick(SOURCE, SOURCE_MODEL)
    mv.click(HEIGHTS, after=0.8)
    mv.field(F_BOTTOM_OFFSET, 8)
    mv.say("Click <b>Generate</b>", "", 0.8)
    log["ball"] = mv.generate(BALL, cut_after=2.0)
    mv.click(PASSES, after=0.8)
    mv.glide(*REST)
    mv.say("Parallel rows, with Waterlines on the steep boss",
           "Stepover Auto: from the cusp height, 0.05 mm", 4.2)
    mv.say("A ball nose is for curved surfaces", "on flat floors its rows leave scallops, and this plate has no curved faces", 4.4)
    mv.say("This plate: rough Adaptive, finish with the flat end mill",
           "keep the ball nose for parts with curved faces", 4.0)
    mv.hide_caption()
    mv.card("outro", "Rough with Adaptive, finish with Waterline",
            "CamCraft 0.32.0 · the Sample Plate from SolidCraft 0.66.0", 5.0)
    mv.end_at = mv.t()
    return log


def check_all(mv: Plate, log):
    """Over the MCP port, behind the outro card."""
    cc = CamCraft(PORT)
    mv.check("Source Stock: the error from the question", "the model fills the pocket at every level" in log["stock"],
             log["stock"][:160])
    for k in ("rough", "walls", "floor", "ball"):
        mv.check(f"log: {k} generated", log[k].startswith("generated"), log[k][:120])
    ops = {o["name"]: o for o in cc.call("get_job")["operations"]}
    mv.check("four operations", list(ops) == [ROUGH, WALLS, FLOOR, BALL], str(list(ops)))
    plate = {"offset": 8.0, "reference": "bottom_of_model"}

    def op(name, kind, tool, source, **want):
        o = ops.get(name)
        if not o:
            mv.check(name, False, "missing"); return
        p = next(iter(o["params"].values()))
        bad = {k: p.get(k) for k, v in want.items() if p.get(k) != v}
        mv.check(f"{name}: {kind}, {tool}, source {source}, {want}",
                 o["kind"] == kind and o["tool"] == tool and o["source"].get("model") == source and not bad
                 and o["status"] in ("ok", "review"),
                 f"{o['kind']}, {o['tool']}, {o['source']}, {o['status']}, {round(o.get('est_s') or 0)} s" + (f", off: {bad}" if bad else ""))

    op(ROUGH, "3D Pocket", "EM-1200-2FL", "sample-plate", strategy="adaptive", optimal_load=0.3,
       stock_to_leave=0.3, stepdown=4.0, bottom_z=plate)
    op(WALLS, "3D Finish", "EM-0800-4FL", "sample-plate", pattern="waterline", stepdown=0.5, bottom_z=plate)
    op(FLOOR, "3D Pocket", "EM-0800-4FL", "sample-plate", strategy="offset_rings", rest_rough=True,
       stepdown=14.0, stock_to_leave=0.0, bottom_z=plate)
    op(BALL, "3D Finish", "BN-0600", "sample-plate", pattern="parallel", bottom_z=plate)
    v = cc.call("verify", name=ROUGH)
    notes = (v.get("operations") or [{}])[0].get("notes", [])
    adaptive = sorted({float(m) for n in notes for m in re.findall(r"^Z ([\d.]+): arc output", n)}, reverse=True)
    fallback = [n for n in notes if "Offset rings cut the level" in n]
    mv.check("Rough: adaptive levels", len(adaptive) >= 3, f"levels {adaptive}; fallback: {[f[:90] for f in fallback]}")
    mv.check("Rough: at most one area fell back to Offset rings", len(fallback) <= 1, str(len(fallback)))
    try:
        cc.call("add_operation", kind="3D Finish", tool="EM-0800-4FL", source="sample-plate", name="probe",
                params={"pattern": "parallel"})
        cc.call("delete_operation", name="probe")
        mv.check("3D Finish Parallel refuses a flat end mill", False, "it was accepted")
    except RuntimeError as e:
        mv.check("3D Finish Parallel refuses a flat end mill", "flat end mill" in str(e), str(e)[-160:])
    r = cc.rpc("tools/call", {"name": "render_stock", "arguments": {"width": 320, "height": 200}})
    d = json.loads(next(c["text"] for c in r["content"] if c.get("type") == "text"))
    mv.check("simulated stock: no gouge", d["gouge"]["cells"] == 0, str(d["gouge"]))
    mv.check("simulated stock: nothing left over the part", d["rest"]["cells"] == 0 and d.get("clean"),
             f"rest {d['rest']['cells']} cells, clean {d.get('clean')}")


if __name__ == "__main__":
    out = sys.argv[1]
    t0 = time.monotonic()
    while True:
        try:
            win = window(); break
        except IndexError:
            if time.monotonic() - t0 > 120: sys.exit("the CamCraft window did not open")
            time.sleep(1)
    xdo("windowmove", win, 0, 0, "windowsize", win, W, H)
    time.sleep(1.5)
    t0 = time.monotonic()                               # CamCraft imports sample-plate.sc
    while True:
        try:
            if CamCraft(PORT, timeout=15).call("get_job", summary=True)["models"]: break
        except (OSError, RuntimeError):
            pass
        if time.monotonic() - t0 > 180: sys.exit("CamCraft did not load sample-plate.sc")
        time.sleep(2)
    cc = CamCraft(PORT)
    cc.call("fit_stock", sides=[0, 0, 0, 0, 0, 0])     # the stock: the part's box, 80 x 50 x 22 mm
    for t in TOOLS:
        cc.call("add_tool", catalog=t)
    del cc
    xdo("windowfocus", "--sync", window())             # no window manager: keystrokes go to the focused window
    xdo("mousemove", *TAB_3D, "click", 1); time.sleep(1.0)
    xdo("mousemove", *VIEW)
    for _ in range(3):                                  # closer to the part
        xdo("click", 4); time.sleep(0.3)
    xdo("mousemove", *REST)
    time.sleep(6.0)                                     # the MCP toasts fade
    mv = Plate(out)
    try:
        log = play(mv)
        time.sleep(0.5)
        check_all(mv, log)
    finally:
        mv.finish()
    sys.exit(0 if mv.checks and all(c["ok"] for c in mv.checks) else 1)
