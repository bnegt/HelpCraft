import { test } from "@playwright/test";
import { settle } from "./lib/camcraft";
import { beginDeepDive, VIDEO } from "./lib/deepdive";
import { bore125, pane125, ribbon125, setUp, view125, zoomAt } from "./lib/v034";

// A help movie, not a test: "Deep dive: Bore", narrated by Kokoro am_eric (fixtures/voice/deepdive-bore,
// made by scripts/voice-clips.cjs). Recorded against CamCraft v0.34.0 at 125 % (lib/v034.ts points):
//   scripts/help-movie.sh v0.34.0 deepdive-bore deepdive-bore
// The manus: docs/manus/camcraft/deepdive/19-bore.md.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: VIDEO });
test.setTimeout(900_000);

const at = (q: { x: number; y: number }) => [q.x, q.y] as const;

test("help movie: deep dive, Bore", async ({ page }) => {
  const d = await beginDeepDive(page, "deepdive-bore", "Bore", ribbon125.bore, 6, "deepdive-bore", {
    setUp, generateAt: pane125.generate, group: "Drill",
    after125: (p) => zoomAt(p, view125.hole, 2),
  });
  await d.popup("Bore", [
    ["For", "A hole milled to its finished size: the end mill circles the wall, level by level or in a helix."],
    ["Picks", "Holes detected from the model, or holes you click. One finished wall per hole."],
    ["Tool", "A flat end mill smaller than the hole, with room to orbit."],
  ]);
  await d.say("tool");
  await d.caption("<b>Tool</b>: EM-0600-4FL · F 1200 · Flood", "Climb milling", 1_200);
  await d.go(...at(bore125.tool));
  await d.hush(300);
  await d.go(...at(bore125.tool));

  await d.step(2, "Geometry");
  await d.say("geometry");
  await d.caption("<b>Source</b> → <b>ops-plate</b>, <b>Apply</b>, <b>Detect holes</b>", "", 1_500);
  await d.go(...at(bore125.source));
  await d.go(...at(bore125.sourceModel));
  await d.go(...at(pane125.apply));
  await settle(page, 600);
  await d.go(...at(bore125.detect));
  await settle(page, 800);
  await d.hush(200);
  await d.say("detected");
  await d.caption("1 hole · X 40 · Y −20 · Ø6.9 · floor Z 6", "A stepped hole is refused by name at Generate", 4_000);
  await d.hush(300);
  await d.go(...at(bore125.geometry));

  await d.step(3, "Heights");
  await d.go(...at(bore125.heights));
  await d.say("heights");
  await d.popup("Heights", [
    ["Clearance Z", "Travel between holes. Top of stock + 25 mm, Z 45."],
    ["R plane", "Where the feed starts: Top of model + 0 mm, Z 20."],
    ["Override the hole floors / Break-through", "As in Drill: a typed depth, or how far past a through hole."],
    ["Stepdown", "The depth of each level (5 mm). With Helical it is the helix pitch."],
  ]);
  await d.go(...at(bore125.heights));

  await d.step(4, "Rings or Helical");
  await d.go(...at(bore125.passes));
  await d.say("passes");
  await d.popup("Passes", [
    ["Strategy", "Rings (level by level) or Helical."],
    ["Pass starts at", "Auto, or from the inside or outside ring."],
    ["Stock to leave", "Material left on the wall for a finishing pass."],
    ["Tolerance", "How closely the path follows the wall (0.01 mm)."],
  ]);
  await d.generate("rings", "Rings: three levels, three plunges", "21 moves · est 0:06", "rings");
  await d.say("helical");
  await d.caption("Set <b>Strategy</b> to <b>Helical</b> and generate", "", 1_500);
  await d.go(...at(bore125.strategy));
  await d.go(...at(bore125.helical));
  await d.hush(200);
  await d.go(...at(pane125.generate));
  await settle(page, 2_500);
  await page.screenshot({ path: "/out/help/deepdive-bore-failed.png" }).catch(() => {});
  await d.say("failed");
  await d.caption("<b>Failed</b>: the helix descends at 60.5°, steeper than 15°",
    "Set the helix pitch to 0.757 mm or less, or use Rings", 4_000);
  await d.hush(300);

  await d.say("pitch");
  await d.caption("<b>Heights</b> → <b>Helix pitch</b> 0.75 mm", "", 1_500);
  await d.go(...at(bore125.failedPasses));
  await d.go(...at(bore125.failedHeights));
  await d.go(...at(pane125.foldIssues));
  await page.mouse.move(1240, 600, { steps: 12 });
  for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, 120); await settle(page, 150); }
  await settle(page, 500);
  await d.type(...at(bore125.helixPitch), "0.75");
  await d.hush(200);
  await d.generate("helical", "Helical, 0.75 mm pitch: no plunges", "49 moves · 45 arcs · est 0:04", "helical-result");

  await d.step(5, "Entry and exit");
  await d.go(...at(bore125.entry));
  await page.mouse.move(1240, 600, { steps: 12 });
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 120); await settle(page, 150); }
  await d.say("entry");
  await d.popup("Entry and exit", [
    ["Type", "Plunge, Ramp or Helix."],
    ["Linking", "Level to level, Equal depth steps, and the planes between levels and passes."],
    ["Plunge", "The height above the material where the plunge feed starts (2 mm)."],
    ["Entry feeds", "Ramp, helix and plunge feeds for the entry, apart from the wall cut."],
  ]);

  await d.step(6, "When to change what");
  await d.say("summary");
  await d.popup("Bore · when to change what", [
    ["Pilot", "Drill or mill a hole first; Bore finishes the wall."],
    ["Rings", "Works in any hole; a plunge at every level."],
    ["Helical", "Smoother and shorter, with a gentle pitch: under 15° of descent."],
    ["Stock to leave", "Leave some when a finishing pass follows."],
  ]);
  await d.finish("Every setting of Bore, in CamCraft v0.34.0", "outro");
});
