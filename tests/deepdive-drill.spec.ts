import { test } from "@playwright/test";
import { settle } from "./lib/camcraft";
import { beginDeepDive, VIDEO } from "./lib/deepdive";
import { drill125, pane125, ribbon125, setUp, view125, zoomAt } from "./lib/v034";

// A help movie, not a test: "Deep dive: Drill", narrated by Kokoro am_eric (fixtures/voice/deepdive-drill,
// made by scripts/voice-clips.cjs). Recorded against CamCraft v0.34.0 at 125 % (lib/v034.ts points):
//   scripts/help-movie.sh v0.34.0 deepdive-drill deepdive-drill
// The manus: docs/manus/camcraft/deepdive/18-drill.md.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: VIDEO });
test.setTimeout(900_000);

const at = (q: { x: number; y: number }) => [q.x, q.y] as const;

test("help movie: deep dive, Drill", async ({ page }) => {
  const d = await beginDeepDive(page, "deepdive-drill", "Drill", ribbon125.drill, 5, "deepdive-drill", {
    setUp, generateAt: pane125.generate, group: "Drill",
    after125: (p) => zoomAt(p, view125.hole, 2),
  });
  await d.popup("Drill", [
    ["For", "Holes made with a canned cycle: to each hole, feed down, back up."],
    ["Picks", "Holes detected from the model, or holes you click."],
    ["Tool", "A drill (the Drills group of the library), or a spot drill, tap or reamer for those cycles."],
  ]);
  await d.say("tool");
  await d.caption("Open <b>Tool</b>", "DR-0680 · Ø6.8, the tap drill for M8", 1_200);
  await d.go(...at(drill125.tool));
  await d.popup("Tool", [
    ["Tool", "The tools in this document; Choose from library adds another."],
    ["Coolant / Feed", "Flood here; the feed comes from the tool's cutting data (630 mm/min)."],
    ["Cutting data", "Tool material, flutes, spindle speed (6600 rpm) and surface speed. State the workpiece material for a suggestion."],
  ]);
  await d.go(...at(drill125.tool));
  await d.hush(200);

  await d.step(2, "Geometry: detect the holes");
  await d.say("detect-fail");
  await d.caption("Click <b>Detect holes</b>", "Source is still Stock", 1_200);
  await d.go(...at(drill125.detect));
  await d.hush(600);
  await d.say("source");
  await d.caption("Set <b>Source</b> to <b>ops-plate</b>, <b>Apply</b>, detect again", "", 1_500);
  await d.go(...at(drill125.source));
  await d.go(...at(drill125.sourceModel));
  await d.go(...at(pane125.apply));
  await settle(page, 600);
  await d.go(...at(drill125.detect));
  await settle(page, 800);
  await d.say("detected");
  await d.caption("1 hole · X 40 · Y −20 · Ø6.9", "Entry Z 20, floor Z 6: a blind hole, the tip stops at the floor", 4_000);
  await d.hush(300);
  await d.go(...at(drill125.geometry));

  await d.step(3, "Heights");
  await d.go(...at(drill125.heights));
  await d.say("heights");
  await d.popup("Heights", [
    ["Clearance Z", "Travel between holes. Top of stock + 25 mm, Z 45."],
    ["R plane", "Where the feed starts. Top of model + 2 mm, Z 22: leave a gap above the hole."],
    ["Override the hole floors", "Drill to a depth you type instead of the model's floor."],
    ["Break-through", "How far past the bottom of a through hole, from the full diameter."],
  ]);
  await d.go(...at(drill125.heights));

  await d.step(4, "The cycle and pecking");
  await d.go(...at(drill125.passes));
  await d.say("passes");
  await d.caption("Open the <b>Cycle</b> list", "Auto → Peck for this tool and a depth of 14", 1_200);
  await d.go(...at(drill125.cycle));
  await d.hush(400);
  await page.keyboard.press("Escape");
  await settle(page, 400);
  await d.generate("auto", "Peck depth Auto: one plunge", "4 moves · est 0:02", "auto");
  await d.say("peck");
  await d.caption("Set <b>Peck depth</b> to 4 mm", "Same hole, same floor", 1_500);
  await d.go(...at(drill125.peckDepth));
  await d.type(...at(drill125.peckValue), "4");
  await d.hush(200);
  await d.generate("peck", "Peck depth 4 mm: four plunges", "10 moves · the drill backs out to clear the chips", "peck-result");

  await d.step(5, "When to change what");
  await d.say("summary");
  await d.popup("Drill · when to change what", [
    ["No holes found", "Set Source to the model, then Detect holes."],
    ["R plane", "Keep a gap above the hole top; CamCraft notes an R plane that sits on it."],
    ["Peck depth", "Shorter pecks for deep holes and stringy chips; Auto for short ones."],
    ["Next", "A thread mill, or Bore to finish the wall to size."],
  ]);
  await d.finish("Every setting of Drill, in CamCraft v0.34.0", "outro");
});
