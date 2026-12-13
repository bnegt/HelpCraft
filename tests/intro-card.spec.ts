import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { open } from "./lib/camcraft";
import { Movie } from "./lib/movie";

// Only the intro and outro cards, on the real app: a quick look at the card layout (lib/movie.ts)
// without recording a whole help movie. HELP_MOVIE=1 like the movies; writes out/help/intro-card.webm.
test.skip(!process.env.HELP_MOVIE, "set HELP_MOVIE=1 to record");
test.use({ video: { mode: "on", size: { width: 1440, height: 900 } } });
test.setTimeout(90_000);

const OUT = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "test-results", "help");

test("help movie: intro and outro cards", async ({ page }) => {
  const mv = Movie.start(page);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro("Deep dive: Face", "Every setting of the Face operation: what it changes, and when to use it", 3_500);
  await page.waitForTimeout(1_500);
  await mv.outro("Next deep dive: 2D Contour", "Every setting of the Contour operation");
  await mv.save(OUT, "intro-card");
});
