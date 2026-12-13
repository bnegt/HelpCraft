import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { importModel, open, settle, shift } from "./lib/camcraft";
import { contour, firstPart, ribbon, stock, toolLibrary, twoDMenu } from "./lib/coords";
import { Movie } from "./lib/movie";
import { CONTOUR_TOOL } from "./lib/flows";

// A help movie, not a test: "How to make a contour toolpath" in CamCraft, recorded
// as video with captions and a visible cursor. Skipped unless HELP_MOVIE=1:
//   docker compose run --rm -e HELP_MOVIE=1 test npx playwright test help-contour
// Writes out/help/contour-path.webm (out/ is mounted at /out by scripts/help-movie.sh,
// else tests/test-results/help/).
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record the help movie");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(240_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");

test("help movie: how to make a contour toolpath", async ({ page }) => {
  const N = 6;
  const mv = Movie.start(page);
  await open(page);
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("Making a contour toolpath", "CamCraft · cut around the outside of a part with a 6 mm end mill", 3_500);

  await mv.step(1, N, "Import the part");
  await mv.caption("Click <b>Model</b> and pick your STL, STEP or OBJ file", "Here: a 100 × 60 × 15 mm plate");
  const m = shift(ribbon.model);
  await page.mouse.move(m.x, m.y, { steps: 30 });
  await page.waitForTimeout(400);
  await importModel(page, "first-part.obj");
  await mv.caption("The part appears in the viewport and under MODELS", "", 2_200);

  await mv.step(2, N, "Stock");
  await mv.caption("Click <b>Stock</b> to set the block you cut from", "", 1_800);
  await mv.go(ribbon.stock);
  await mv.caption("<b>Fit to Models</b> wraps the part in a box", "2 mm margin on every side: 104 × 64 × 19 mm", 1_800);
  await mv.go(stock.fitToModels);
  await page.waitForTimeout(1_500);

  await mv.step(3, N, "Tool");
  await mv.caption("Open <b>Tools</b> and find a 6 mm flat end mill in the catalog", "", 1_800);
  await mv.go(ribbon.tools);
  await mv.go(toolLibrary.catalogTab);
  await mv.caption("Type in the <b>filter</b> to narrow the list", "It matches the name, the diameter or the part number", 1_800);
  await mv.typeInto(toolLibrary.nameFilter, "EM-0600");
  await mv.caption("Click <b>Add</b>: it becomes tool T1 in this document", "", 1_400);
  await mv.go(toolLibrary.firstRowAdd);
  await mv.caption("Its flutes are 15 mm long, but this cut goes 17 mm deep", "Above the flutes the wider shank would rub the wall, so Post would refuse", 3_200);
  await mv.caption("Open <b>Document</b> and click the tool's row to edit it", "", 1_400);
  await mv.go(toolLibrary.documentTab);
  await mv.go(toolLibrary.firstRowEdit);
  await mv.caption(`Set <b>Flute length</b> to ${CONTOUR_TOOL.flute} mm and <b>Apply</b>`, "A long-flute 6 mm end mill", 1_400);
  await mv.typeInto(toolLibrary.fluteLength, CONTOUR_TOOL.flute);
  await mv.go(toolLibrary.apply);
  await page.waitForTimeout(800);
  await mv.go(toolLibrary.close);

  await mv.step(4, N, "Contour operation");
  await mv.caption("<b>2D</b> → <b>2D Contour</b> creates the operation", "It picks up T1 by itself", 1_800);
  await mv.go(ribbon.twoD);
  await mv.go(twoDMenu.contour, { pause: 700 });
  await page.waitForTimeout(1_000);

  await mv.step(5, N, "Pick the outline");
  await mv.caption("Set <b>Click selects</b> to <b>Edges</b>", "", 1_600);
  await mv.go(contour.clickSelectsEdges);
  await mv.caption("<b>Frame</b> brings the whole part into view", "", 1_400);
  await mv.go(ribbon.frame);
  await mv.caption("<b>Shift+click</b> the bottom edge: it picks the whole loop", "Four edges, stitched into one ring", 1_600);
  await mv.go(firstPart.bottomFrontEdge, { shift: true, pause: 900 });
  await page.waitForTimeout(1_800);
  await mv.caption("Set <b>Side</b> to <b>Outside</b>: the tool runs around the part, not into it", "", 1_800);
  await mv.go(contour.sideAfterLoop);
  await mv.go(contour.sideOutside, { pause: 700 });

  await mv.step(6, N, "Generate");
  await mv.caption("Click <b>Generate</b>", "", 1_400);
  await mv.go(contour.generate);
  await settle(page, 1_500);
  await mv.caption("Done: 4 passes down to the bottom, rounded corners outside the part", "Next: Simulate to check it, or Post to write the G-code", 4_500);

  await mv.outro("That's a contour toolpath", "Model → Stock → Tool → 2D Contour → Edges + Shift+click → Outside → Generate", 4_000);

  await mv.save(OUT, "contour-path");
});
