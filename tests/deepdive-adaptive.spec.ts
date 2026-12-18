import { test } from "@playwright/test";
import { beginDeepDive, VIDEO } from "./lib/deepdive";
import { clearingEntryAndFeeds, squarePocket, zoomSquarePocket } from "./lib/deepdive-clearing";
import { passes125, props125, ribbon125 } from "./lib/v032";

// A help movie, not a test: "Deep dive: 2D Adaptive", narrated. The voice is fixtures/voice/deepdive-adaptive
// (Kokoro am_eric, run locally; the text is its script.json, made into clips by scripts/voice-clips.cjs); each d.say(id) plays one
// clip, and the mp4 step mixes them in. Recorded against CamCraft v0.32.0 at 125 % (lib/v032.ts points):
//   scripts/help-movie.sh v0.32.0 deepdive-adaptive deepdive-adaptive
// The manus: docs/manus/camcraft/deepdive/6-adaptive.md.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: VIDEO });
test.setTimeout(900_000);

test("help movie: deep dive, 2D Adaptive", async ({ page }) => {
  const d = await beginDeepDive(page, "deepdive-adaptive", "2D Adaptive", ribbon125.adaptive, 7, "deepdive-adaptive");
  await d.popup("2D Adaptive", [
    ["For", "Rough a pocket with controlled side engagement."],
    ["Picks", "A floor face, a closed chain, or suitable closed chains from a placed profile."],
    ["Tool", "A flat end mill or bull-nose. Leave room for the path to turn in the narrowest area."],
  ]);
  await d.say("top");
  await d.top();
  await d.say("tool");
  await d.caption("Select the Ø6 mm flat end mill", "It leaves room for turns in the square recess", 1_700);
  await d.go(props125.tool.x, props125.tool.y);
  await d.go(props125.toolEm6.x, props125.toolEm6.y);
  await d.hush(300);
  await squarePocket(page, d);

  await d.step(4, "Method and optimal load");
  await d.go(props125.passes.x, props125.passes.y);
  await d.say("passes");
  await d.popup("Passes · cutting pattern", [
    ["Method", "Spiral expands through the pocket. Trochoidal follows lanes with loops and cleans up the remaining corners."],
    ["Pass starts at", "Auto keeps the usual adaptive order. Inside or Outside can use offset rings when the area demands it. Trochoidal uses Auto."],
    ["Stock to leave", "Reserve wall material for a finishing operation."],
    ["Arc turns / Corner relief", "Review rounded transitions and relief at tight corners where the pattern supports them."],
    ["Optimal load (% of D)", "Controls radial engagement relative to cutter diameter. It changes the spiral's spacing."],
  ]);
  await d.generate("spiral", "The default Spiral path clears the selected area", "Two depth levels reach Z 12", "spiral");
  await d.say("zoom");
  await zoomSquarePocket(page, d);
  await d.hush(200);
  await d.say("load");
  await d.caption("Raise <b>Optimal load</b> from 14.64% to 20%",
    "Compare the spacing at the same floor depth", 1_900);
  await d.type(passes125.optimalLoad.x, passes125.optimalLoad.y, "20");
  await d.hush(200);
  await d.generate("load", "The planner changes the path as radial engagement changes",
    "Choose the load with the cutter, material and setup in mind", "load-result");
  await d.say("trochoidal");
  await d.popup("Passes · Trochoidal controls", [
    ["Max engagement / Loop width", "Limit engagement angle and the band swept by the loop centres."],
    ["Return / Microlift height", "Choose how the cutter returns. A microlift needs room below clearance."],
    ["Return feed", "Set it on Feeds when the Trochoidal method is active and a different return rate is needed."],
  ]);

  await clearingEntryAndFeeds(page, d, "Feeds and cutting data");

  await d.step(7, "When to change what");
  await d.say("summary");
  await d.popup("2D Adaptive: when to change what", [
    ["Every pocket", "Check the floor reference, cutter fit and entry room."],
    ["Engagement", "Choose an optimal load and inspect the resulting path, including any clean-up notes."],
    ["Method", "Check Spiral for area clearing and Trochoidal for close engagement control along lanes."],
    ["Finish later", "Leave stock at the wall and verify the roughing path in simulation."],
  ]);
  await d.finish("Next deep dive: 2D Offset", "outro");
});
