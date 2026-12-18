import type { Page } from "@playwright/test";
import type { beginDeepDive } from "./deepdive";
import { scrollProps } from "./v030-ui125";
import { geo125, heights125, props125, view125, zoomAt } from "./v032";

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
  await d.go(geo125.faces.x, geo125.faces.y);
  await d.go(view125.squareFloor.x, view125.squareFloor.y);
  await d.hush(300);

  await d.step(3, "Heights and depth levels");
  await d.go(props125.heights.x, props125.heights.y);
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
  await d.go(heights125.bottomFrom.x, heights125.bottomFrom.y);
  await d.go(heights125.selection.x, heights125.selection.y);
  await d.go(props125.apply.x, props125.apply.y);
  await d.hush(300);
  await scrollProps(page, -8);
}

export async function zoomSquarePocket(page: Page, d: DeepDive) {
  await d.caption("Zoom into the recess and hide the model", "The cutting moves at both levels are easier to inspect", 1_600);
  await zoomAt(page, view125.squareFloor, 3, 250);
  await d.go(view125.modelEye.x, view125.modelEye.y);
}

export async function clearingEntryAndFeeds(page: Page, d: DeepDive, title: string) {
  await d.step(5, "Entry and linking");
  await d.go(props125.leadIn.x, props125.leadIn.y);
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
  await d.go(props125.feeds.x, props125.feeds.y);
  await d.say("feeds");
  await d.feeds();
}
