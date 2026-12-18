import type { Page } from "@playwright/test";
import { settle } from "./camcraft";
import type { beginDeepDive } from "./deepdive";
import { scrollProps } from "./v030-ui125";

type DeepDive = Awaited<ReturnType<typeof beginDeepDive>>;

// Voice clips these steps play when the movie is narrated (d.say does nothing when it is not):
// geometry, pick, heights, bottom; entry, approach, feeds.

export async function squarePocket(page: Page, d: DeepDive) {
  await d.step(2, "Geometry and pocket selection");
  await d.say("geometry");
  await d.popup("Geometry", [
    ["Selection", "Pick the floor face or a closed edge chain. A nested boundary can define an island to leave."],
    ["Boundary / Containment", "Control which area is machined and where the cutter sits relative to its boundary."],
    ["Offsets / Corners / Open edges", "Change the size and shape of the cutting area. Review extensions at open edges."],
    ["Do not touch / Clearance", "Protect fixtures and finished features with room for the tool assembly."],
  ]);
  await d.say("pick");
  await d.caption("Choose <b>Faces</b> and click the square recess floor",
    "The highlight confirms the boundary of the area to clear", 2_000);
  await d.go(1277, 500);
  await d.go(621, 427);
  await d.hush(300);

  await d.step(3, "Heights and depth levels");
  await d.go(1215, 386);
  await d.say("heights");
  await d.popup("Heights", [
    ["Tilted plane (3+2)", "Choose an indexed plane on a machine that supports it."],
    ["Clearance Z", "The high travel plane. Set above fixtures and the work."],
    ["Top / Bottom Z · From / Offset", "Select the reference and check the resulting Z. A floor face can supply Bottom Z."],
    ["Hop below clearance / Stepdown", "Set lower linking behaviour and the maximum depth per level."],
  ]);
  await scrollProps(page, 8);
  await d.say("bottom");
  await d.caption("Set <b>Bottom Z › From</b> to <b>Selection</b>",
    "The model top is Z 20 and the selected floor is Z 12", 1_800);
  await d.go(1392, 644);
  await d.go(1315, 833);
  await d.go(1178, 816);
  await d.hush(300);
  await scrollProps(page, -8);
}

export async function zoomSquarePocket(page: Page, d: DeepDive) {
  await d.caption("Zoom into the recess and hide the model", "The cutting moves at both levels are easier to inspect", 1_600);
  await page.mouse.move(621, 427, { steps: 24 });
  for (let i = 0; i < 4; i++) {
    await page.mouse.wheel(0, -85);
    await settle(page, 180);
  }
  await d.go(273, 509);
}

export async function clearingEntryAndFeeds(page: Page, d: DeepDive, title: string) {
  await d.step(5, "Entry and linking");
  await d.go(1145, 417);
  await d.say("entry");
  await d.popup("Lead in / Lead out · entry", [
    ["Entry Type", "Plunge enters vertically, Ramp slopes down, Helix spirals and Arc uses a curved entry where it fits."],
    ["Helix controls", "Check radius, minimum radius, pitch or angle, and turn direction. Read the path notes for any fallback."],
    ["Level to level / Equal depth steps", "Choose the descent between levels and optionally divide depth evenly."],
    ["Between levels / passes", "Set travel and lift heights. Inspect links that pass around islands and protected items."],
  ]);
  await scrollProps(page, 18);
  await d.say("approach");
  await d.popup("Lead in / Lead out · approach rates", [
    ["Plunge / Feed start", "Set where the movement switches from rapid to cutting travel."],
    ["Entry feeds / Engagement", "Review the approach, entry and retract feed controls where available."],
    ["Arc / Pre-drilled entry", "Check the room for a curved entry. A proved earlier drill hole can supply a plunge where supported."],
  ]);
  await scrollProps(page, -18);

  await d.step(6, title);
  await d.go(1260, 417);
  await d.say("feeds");
  await d.feeds();
}
