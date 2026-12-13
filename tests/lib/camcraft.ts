import { expect, type Page } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";
import * as coords from "./coords";
import { type XY, ribbon } from "./coords";
import { PNG } from "pngjs";

export const FIXTURES = path.join(__dirname, "..", "fixtures");

/** Console errors, uncaught page errors and panics, collected from page creation on. */
export function collectConsole(page: Page) {
  const errors: string[] = [];
  const all: string[] = [];
  page.on("console", (m) => {
    all.push(`${m.type()}: ${m.text()}`);
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return { errors, all };
}

/**
 * Load the app and wait until the runner says it is running and has drawn. `layout: false` skips
 * finding the layout offset for coords.ts, for specs that use their own screen points (lib/v030.ts).
 */
export async function open(page: Page, opts: { layout?: boolean } = {}) {
  const firstFrame = page.waitForEvent("console", {
    predicate: (m) => m.text().includes("first frame drawn"),
    timeout: 90_000,
  });
  await page.goto("./");
  const status = page.locator("#camcraft-status");
  await expect(status).toHaveAttribute("data-state", /running|refused/, { timeout: 90_000 });
  expect(await status.getAttribute("data-state"), (await status.textContent()) ?? "").toBe("running");
  await firstFrame;
  // The first frames ignore input; give egui a moment before clicking.
  await settle(page, 1_000);
  dy = opts.layout === false ? 0 : await findLayoutDy(page);
}

// ---- layout offset: coords.ts is in the v0.28.0 layout; newer builds add a menu bar above
// the ribbon and push everything down. open() finds the Browser pane tab (fixtures/browser-tab.png,
// at y 99 in v0.28.0) and every point, mouse move and crop goes through shift() by that much.
const TAB = { x: 34, y: 99 };
let dy = 0;
/** The vertical layout offset of this build against coords.ts (0 on v0.28.0, 24 with the menu bar). */
export const layoutDy = () => dy;
/** A coords.ts point or rect, moved to this build's layout. */
export function shift<T extends { y: number }>(p: T): T {
  if (coords.fixedOnScreen.has(p)) return p;
  return { ...p, y: p.y + (coords.inViewport.has(p) ? Math.round(dy / 2) : dy) };
}

async function findLayoutDy(page: Page): Promise<number> {
  const tpl = PNG.sync.read(fs.readFileSync(path.join(FIXTURES, "browser-tab.png")));
  const lo = -12, hi = 60; // search window around the v0.28.0 position
  const shot = PNG.sync.read(await page.screenshot({ clip: { x: TAB.x, y: TAB.y + lo, width: tpl.width, height: tpl.height + hi - lo } }));
  const scale = shot.width / tpl.width; // device pixels per CSS pixel
  let best = { d: Infinity, y: 0 };
  for (let y = 0; y + tpl.height * scale <= shot.height; y++) {
    let d = 0;
    for (let ty = 0; ty < tpl.height && d < best.d; ty++)
      for (let tx = 0; tx < tpl.width; tx++) {
        const i = (ty * tpl.width + tx) * 4, j = ((y + Math.round(ty * scale)) * shot.width + Math.round(tx * scale)) * 4;
        for (let c = 0; c < 3; c++) d += Math.abs(tpl.data[i + c] - shot.data[j + c]);
      }
    if (d < best.d) best = { d, y };
  }
  // A mean difference of more than ~8 per channel means the tab isn't there: the layout changed in
  // some other way, and guessing an offset would only move the failure somewhere harder to read.
  const mean = best.d / (tpl.width * tpl.height * 3);
  if (mean > 8) throw new Error(`can't find the Browser pane tab (best mean diff ${mean.toFixed(1)}); re-find coords.ts`);
  return Math.round(best.y / scale) + lo;
}

/** egui repaints on input; wait a few frames for the result of the last action. */
export async function settle(page: Page, ms = 400) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForTimeout(ms);
}

// ---- calibration: a marked screenshot before every click (see calibrate.spec.ts) ----
const names = new Map<object, string>();
for (const [group, v] of Object.entries(coords)) {
  if (v && typeof v === "object") for (const [k, p] of Object.entries(v)) if (p && typeof p === "object") names.set(p, `${group}.${k}`);
}
let calibrateDir: string | undefined;
let calibrateN = 0;
export function calibrateInto(dir: string | undefined) { calibrateDir = dir; calibrateN = 0; if (dir) fs.mkdirSync(dir, { recursive: true }); }

async function mark(page: Page, q: XY) {
  if (!calibrateDir) return;
  const p = shift(q);
  const name = names.get(q) ?? `unnamed(${p.x},${p.y})`;
  await page.evaluate(({ x, y, name }) => {
    const d = document.createElement("div");
    d.id = "hc-mark";
    d.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border:2px solid #f0f;border-radius:50%;pointer-events:none;z-index:9;box-shadow:0 0 0 1px #000`;
    d.innerHTML = `<div style="position:absolute;left:11px;top:-6px;width:2px;height:36px;background:#f0f"></div><div style="position:absolute;top:11px;left:-6px;height:2px;width:36px;background:#f0f"></div><span style="position:absolute;left:28px;top:2px;white-space:nowrap;font:bold 12px monospace;color:#fff;background:#a0a;padding:1px 4px">${name} (${x},${y})</span>`;
    document.body.appendChild(d);
  }, { ...p, name });
  const file = `${String(++calibrateN).padStart(2, "0")}-${name.replace(/[^\w.()-]+/g, "_")}.png`;
  await page.screenshot({ path: `${calibrateDir}/${file}` });
  await page.evaluate(() => document.getElementById("hc-mark")?.remove());
}

export async function at(page: Page, p: XY, opts: { shift?: boolean } = {}) {
  await mark(page, p);
  if (opts.shift) await page.keyboard.down("Shift");
  const s = shift(p);
  await page.mouse.click(s.x, s.y);
  if (opts.shift) await page.keyboard.up("Shift");
  await settle(page);
}

/** Click a text field, replace its contents and commit with Enter. */
export async function fill(page: Page, p: XY, text: string) {
  await at(page, p);
  await page.keyboard.press("Control+A");
  await page.keyboard.type(text, { delay: 20 });
  await page.keyboard.press("Enter");
  await settle(page);
}

/** Model button -> file chooser -> fixture. */
export async function importModel(page: Page, fixture: string) {
  await mark(page, ribbon.model);
  const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
  const m = shift(ribbon.model);
  await page.mouse.click(m.x, m.y);
  await (await chooser).setFiles(path.join(FIXTURES, fixture));
  await settle(page, 1_000);
}
