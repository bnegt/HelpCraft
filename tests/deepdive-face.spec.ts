import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { open, settle } from "./lib/camcraft";
import { Movie } from "./lib/movie";
import { setUp, snapStatus } from "./lib/v030";
import {
  below, feeds, fromItems, geo, head, heights, passes, plate125, ribbon125, scrollProps, staged, tabs, tabsWrapped,
} from "./lib/v030-ui125";

// A help movie, not a test: "Deep dive: Face", every setting of the Face operation, what it changes
// and when to use it, on the 2D test plate with 1 mm of stock on top of it (a stock that is the part
// leaves nothing to face: Cut Z below its top cuts into the part, and the post refuses). The
// interface goes to 125 % first so the Properties page is easier to read. Recorded against CamCraft v0.30.0 (lib/v030-ui125.ts points):
//   scripts/help-movie.sh v0.30.0 deepdive-face deepdive-face
// The manus with the same text: docs/manus/camcraft/deepdive/1-face.md.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(900_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");
const NAME = "deepdive-face";
const R = { raw: true };
/** Popups go over the viewport, left of the Properties pane. */
const POP = { where: { x: 312, y: 150 }, width: 720 };
/** "What it does", then "When" on its own line. */
const ww = (what: string, when: string) => `${what}<br><i>When:</i> ${when}`;
/** Reading time for a popup: 4 s plus 2.6 s a row. */
const readMs = (rows: number) => 4_000 + 2_600 * rows;

test("help movie: deep dive, Face", async ({ page }) => {
  fs.mkdirSync(OUT, { recursive: true });
  const N = 6;
  const mv = Movie.start(page);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("Deep dive: Face", "Every setting of the Face operation: what it changes, and when to use it",
    4_000, () => setUp(page, "1"));

  const popup = async (heading: string, rows: [string, string][], note?: string) =>
    mv.popup(heading, rows, { ...POP, note, ms: readMs(rows.length) });
  const generate = async (n: string, done: string, sub = "") => {
    await mv.caption("<b>Generate</b>", "", 700);
    await mv.go(head.generate, R);
    await settle(page, 3_500);
    await snapStatus(page, path.join(OUT, `${NAME}-${n}.png`));
    await mv.caption(done, sub, 3_600);
  };

  // 0 A bigger Properties page
  await mv.caption("First, make the <b>Properties</b> page bigger: <b>Ctrl</b> + <b>=</b>",
    "The whole interface goes to 125 %. Ctrl + − and Ctrl + 0 take it back", 2_400);
  await page.keyboard.press("Control+Equal");
  await settle(page, 1_500);
  await mv.caption("The Properties pane is now wider and its text larger", "", 2_400);

  // 1 Face, and the top of its page
  await mv.step(1, N, "Face and the top of its page");
  await mv.caption("<b>2D</b> → <b>Face</b>", "", 900);
  await mv.go(ribbon125.face, R);
  await settle(page, 900);
  await popup("Face", [
    ["For", "Skimming the top of the stock flat at one height: usually the first operation, so every later depth starts from a clean, known surface"],
    ["Picks", "None needed: it faces the whole stock top. Picks on the Geometry tab bound it to a smaller area"],
    ["Tool", "A flat end mill or a bull-nose. The bigger it is, the fewer rows it takes"],
    ["Rather than", "A Pocket, when the whole top is to be cleared and not a region inside the part"],
  ]);
  await popup("The top of the page", [
    ["Tool", ww("The cutter. Face takes a flat end mill or a bull-nose; any other tool is refused by name.",
      "the largest flat tool the machine can drive: fewer rows and a flatter face. Change the stepover with it")],
    ["Coolant", ww("Off, Flood, Mist, Air or Through tool: what the program turns on while this operation cuts.",
      "Flood for most metals, Air or Mist for plastics and wood, Off for a dry run")],
    ["Source", ww("What the operation works from: the Stock, or one of the models.",
      "Stock to face the raw block, which is what Face is for")],
    ["Setup", "The setup (work offset and stock) the operation belongs to"],
    ["Status", "never generated, OK · moves, or why it was refused. Generate again after every change"],
  ]);
  await mv.caption("The coolant choices", "", 600);
  await mv.go(head.coolant, R);
  await page.waitForTimeout(2_200);
  await page.keyboard.press("Escape");
  await settle(page, 400);
  await mv.caption("Generate it as it is: the defaults", "", 900);
  await generate("1", "Rows 3 mm apart over the whole top, at the stock top, Z 21",
    "That only skims: the stock has 1 mm on top of the part, and Cut Z on the Heights tab decides how much comes off");

  // 2 Geometry
  await mv.step(2, N, "Geometry");
  await mv.go(tabs.geometry, R);
  await popup("Geometry: where to face", [
    ["Click selects", ww("What a click in the viewport picks: Models, Faces, Edges or Vertices. Nothing picked: the whole stock top.",
      "pick faces or a closed edge chain to face only part of the top")],
    ["Start point", ww("Where the first row begins: Pick start, then click near a corner. It snaps to a corner of the faced area.",
      "to start in air, away from a clamp, or on the side the chips should go")],
    ["Exit point", ww("Where the tool leaves after the last row: Pick exit, the same way.",
      "to finish away from the part or a clamp, ready for the next tool")],
  ], "Picking works on the Geometry tab only. Clear start and Clear exit take a point away again.");
  let w = await tabsWrapped(page);
  await mv.caption("<b>Pick start</b>, then click the plate's left corner", "", 900);
  await mv.go(below(geo.pickStart, w), R);
  await mv.go(plate125.leftCorner, { ...R, pause: 700 });
  await settle(page, 600);
  await generate("2", "The start marker sits on the corner: the rows begin there",
    "Start X and Start Y now show the snapped corner");
  await popup("Geometry › Boundary", [
    ["Containment", ww("How the tool meets a picked boundary: Inside (its edge touches from inside), Centre on, Outside, or As the kind cuts: Face's own rule, rows that overrun both ends.",
      "Inside to keep the whole tool within a picked area")],
    ["Inside boundary offset", ww("Moves the picked loop: + grows the area, − shrinks it.", "to face a little past, or short of, an edge")],
    ["Outside boundary offset", ww("Moves only the stock side of an open boundary: − pulls the passes in the air closer.", "to cut less air")],
    ["Offset corners", "Round arcs the corners of an offset area, Sharp keeps them square"],
    ["Extend past open edges", ww("Carries the area past edges that have no material beyond them.", "to run fully off a part edge and leave no ridge")],
    ["Do not touch", ww("Faces or edges the whole tool, holder included, must keep clear of, by Clearance. Rows stop short of them.",
      "clamps, a vice jaw, or a face that is already finished")],
  ], "All under Geometry › Boundary, further down the tab.");

  // 3 Heights
  await mv.step(3, N, "Heights");
  await mv.go(tabs.heights, R);
  await popup("Heights", [
    ["Tilted plane (3+2)", ww("Faces on a tilted plane, for machines with indexed 4th and 5th axes.", "off on a 3-axis mill")],
    ["Clearance Z", ww("The height for rapid moves above the work: 25 above the stock top by default.", "raise it to clear clamps or a tall fixture")],
    ["Cut Z", ww("The height of the faced surface: where the rows cut.", "below the stock top by what should come off")],
    ["From", ww("What a height is measured from: Fixed value, Top or Bottom of stock, Top or Bottom of model, Work offset, or Selection. The offset is added to it.",
      "Top of stock to take a set amount off; Top of model to face down to the part")],
  ], "(= Z …) beside each offset shows the height it works out to.");
  w = await tabsWrapped(page);
  await mv.caption("<b>Cut Z</b> from <b>Top of model</b>: face the stock down to the part, Z 20",
    "Not below it: Cut Z under the part's top cuts into the part", 1_200);
  await mv.go(below(heights.cutFrom, w), R);
  await mv.go(below(fromItems.topOfModel, w), R);
  await settle(page, 500);
  await popup("Heights › Levels", [
    ["Stage down to Cut Z", ww("Off: one pass at Cut Z. On: several levels, from Top Z down to Cut Z.",
      "when more must come off than the tool should take in one pass at its full width")],
    ["Top Z (first cut level)", ww("Where the first level cuts.", "the stock top, or just above it when the top is uneven")],
    ["Stepdown", ww("The depth of each level.", "small for a full-width cut: well under the tool diameter, less in hard materials")],
  ]);
  await mv.caption("Tick <b>Stage down to Cut Z</b>", "", 900);
  await mv.go(below(heights.stage, w), R);
  await settle(page, 600);
  await scrollProps(page, 6);
  await mv.caption("<b>Top Z</b> starts at the stock top. <b>Stepdown</b> 0.5 mm: two levels for the 1 mm", "", 1_200);
  await mv.typeInto(staged.stepdown, "0.5", R);
  await generate("3", "Two levels: Z 20.5, then Z 20, the top of the part", "The status line counts them: 2 level(s)");
  await scrollProps(page, -8);

  // 4 Passes
  await mv.step(4, N, "Passes");
  await mv.go(tabs.passes, R);
  await popup("Passes", [
    ["Stepover (Y spacing)", ww("The distance between rows, in mm, not a share of the tool.",
      "about 60–75 % of the tool diameter: 6–7.5 mm for this Ø10. The 3 mm default suits Ø4–5; smaller is a finer face")],
    ["Pass starts at", "Not used on Face: its rows run edge to edge, with no inside or outside order"],
    ["Arc turns at row ends", ww("Rounds the turn between two rows into an arc: a semicircle at half the row spacing.",
      "machines that slow down at sharp corners run smoother and faster")],
    ["Holes", ww("What a row does where the faced area itself has a hole, such as a bore through a picked face: Lift over (stops a tool radius short, crosses at clearance), Cut across air (crosses at feed, lifts only over islands), or Cut straight through. Pockets below the faced top do not count.",
      "Lift over is the safe choice; Cut across air saves time over an open bore")],
  ]);
  await mv.caption("<b>Stepover</b> 7 mm, 70 % of the Ø10", "", 900);
  await mv.typeInto(passes.stepover, "7", R);
  await generate("4a", "Fewer rows, and each one still overlaps the last");
  await mv.caption("Tick <b>Arc turns at row ends</b>", "", 900);
  await mv.go(passes.arcTurns, R);
  await generate("4b", "Each turn between rows is now a half circle");

  // 5 Feeds
  await mv.step(5, N, "Feeds");
  await mv.go(tabs.feeds, R);
  await popup("Feeds", [
    ["Feed", ww("How fast the tool moves along a row, in mm/min.", "from the cutting data below, or the tool maker's table")],
    ["Plunge feed", ww("How fast the tool moves down into the cut.", "lower than Feed: straight down, the tool's centre has to cut")],
    ["Climb milling", ww("On: the tooth enters the material thick and leaves it thin, for a better finish. Off: conventional milling.",
      "on for a CNC machine; off for an older machine with backlash in its screws")],
  ]);
  await popup("Feeds › Cutting data", [
    ["Workpiece material", ww("The document's material: every operation reads it.", "set it once, and CamCraft suggests speeds")],
    ["Tool material, Flutes", "Carbide or HSS, and the number of cutting edges: they change the suggestion"],
    ["Spindle speed", "The rpm written into the program for this operation"],
    ["Suggested", ww("A cutting speed (Vc) and chip per tooth (fz) for this material and tool, turned into spindle speed and feed, capped by the machine's limits.",
      "Apply suggestion writes them into Feed and Spindle speed")],
  ]);
  await mv.caption("<b>Workpiece material</b> → <b>Aluminium 6061</b>", "", 900);
  await mv.go(feeds.material, R);
  await mv.go(feeds.aluminium, R);
  await settle(page, 800);
  await mv.caption("A suggestion appears: Vc 425 m/min · fz 0.075 mm",
    "For this Ø10, 4 flutes: 13528 rpm and 4058 mm/min, when the machine allows it", 4_500);

  // 6 Summary
  await mv.step(6, N, "When to change what");
  await popup("Face: when to change what", [
    ["Every time", "Cut Z: how much comes off, never below the part's top. Stepover: 60–75 % of the tool"],
    ["Deeper than one pass", "Stage down to Cut Z, with a Stepdown the tool can take at full width"],
    ["Clamps or a vice", "Clearance Z above them; Do not touch on the jaws; a Start point away from them"],
    ["A bore in the faced area", "Holes: Lift over to be safe, Cut across air to save time"],
    ["A smoother run", "Arc turns at row ends"],
    ["Speeds", "Set the workpiece material once, then Apply suggestion"],
  ]);

  await mv.outro("Deep dive: Face", "Next deep dive: 2D Contour", 4_000);
  await mv.save(OUT, NAME);
});

