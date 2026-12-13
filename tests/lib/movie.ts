import type { Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { at, settle, shift } from "./camcraft";
import type { XY } from "./coords";

// Help-movie overlay for CamCraft (DOM over the canvas; Playwright's video records it):
// caption banner, step badge, a drawn cursor with click rings, info popups, and title cards.
//
// Intro and outro sync: Playwright's video starts when the page is created, so the first second
// shows the app loading. `intro()` logs when the card went up; `saveMovie()` writes that time to
// <name>.json, and the mp4 step (scripts/help-movie.sh) starts the movie there with `-ss`, so the
// first frame is already the solid card. `outro()` fades in and is never removed: it covers the
// frame until the page closes, which is the last frame of the video.
//
// Setup behind the card: `intro(..., during)` runs `during` (import, stock, tools...) while the card
// covers the app; clicks go through it (pointer-events: none). A long setup would hold a still card
// for many seconds, so the .json also gets `cut: [from, to]`, a stretch of that still card for the
// mp4 step to drop.
//
// Logo: the intro card shows the animated CamCraft logo (fixtures/camcraft-logo.gif, 6 s, a cube
// milled into a T) above its text. During setup it shows the gif's first frame (the poster); the gif
// starts when the setup is done, at the end of the cut, so the movie plays the animation from its start.

const BG = "#0a0c10";
const FIX = path.join(__dirname, "..", "fixtures");
const LOGO_GIF = fs.readFileSync(path.join(FIX, "camcraft-logo.gif")).toString("base64");
const LOGO_POSTER = fs.readFileSync(path.join(FIX, "camcraft-logo-poster.png")).toString("base64");
const LOGO_MS = 6_000;

export class Movie {
  private t0 = Date.now();
  private introAt = 0;
  private cut: [number, number] | undefined;
  private cuts: [number, number][] = [];
  constructor(readonly page: Page) {}

  /** Call first thing in the test, before open(): the video's zero is close to this. */
  static start(page: Page) { return new Movie(page); }

  async install() {
    await this.page.evaluate(({ gif, poster }) => {
      const blob = (b64: string, type: string) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type });
      (window as any).__hcLogo = { gif: blob(gif, "image/gif"), poster: URL.createObjectURL(blob(poster, "image/png")) };
    }, { gif: LOGO_GIF, poster: LOGO_POSTER });
    await this.page.evaluate((BG) => {
      const css = document.createElement("style");
      css.textContent = `
        #hc-cap{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);max-width:900px;z-index:20;
          background:rgba(15,18,24,.92);color:#fff;font:600 22px/1.35 system-ui,sans-serif;padding:14px 22px;
          border-radius:10px;border:1px solid #4a90e2;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center;
          pointer-events:none}
        #hc-cap small{display:block;font-weight:400;font-size:16px;color:#b8c4d6;margin-top:4px}
        #hc-step{position:fixed;left:16px;top:96px;z-index:20;background:#4a90e2;color:#fff;font:700 15px system-ui;
          padding:4px 10px;border-radius:6px;pointer-events:none}
        #hc-cur{position:fixed;left:0;top:0;width:22px;height:22px;z-index:30;pointer-events:none;transform:translate(-3px,-2px)}
        .hc-ring{position:fixed;width:36px;height:36px;margin:-18px 0 0 -18px;border:3px solid #ffcc00;
          border-radius:50%;z-index:29;pointer-events:none;animation:hcr .6s ease-out forwards}
        @keyframes hcr{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
        #hc-pop{position:fixed;z-index:25;width:430px;background:rgba(15,18,24,.96);color:#e8edf4;
          font:400 15px/1.4 system-ui,sans-serif;padding:14px 18px 12px;border-radius:10px;border:1px solid #ffcc00;
          box-shadow:0 8px 30px rgba(0,0,0,.6);pointer-events:none;animation:hcin .25s ease-out}
        #hc-pop h4{margin:0 0 8px;font:700 17px system-ui;color:#ffcc00}
        #hc-pop dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:5px 12px}
        #hc-pop dt{font-weight:700;color:#fff;white-space:nowrap}
        #hc-pop dd{margin:0;color:#b8c4d6}
        #hc-pop p{margin:8px 0 0;font-size:13px;color:#8fa0b6}
        .hc-card{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;
          justify-content:center;background:${BG};color:#fff;font:700 44px system-ui;pointer-events:none}
        .hc-card small{font:400 22px system-ui;color:#b8c4d6;margin-top:14px}
        .hc-logo{width:400px;height:400px;margin:-40px 0 8px;
          -webkit-mask-image:radial-gradient(circle closest-side,#000 72%,transparent 100%);
          mask-image:radial-gradient(circle closest-side,#000 72%,transparent 100%)}
        .hc-card.fade-in{animation:hcin .25s ease-out}
        .hc-card.fade-out{animation:hcout .25s ease-in forwards}
        @keyframes hcin{from{opacity:0}to{opacity:1}}
        @keyframes hcout{from{opacity:1}to{opacity:0}}`;
      document.head.appendChild(css);
      const cur = document.createElement("div");
      cur.id = "hc-cur";
      cur.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 2 L2 18 L6.5 14 L9.5 20.5 L12.5 19 L9.5 12.8 L15.5 12.8 Z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
      document.body.appendChild(cur);
      const move = (e: MouseEvent) => { cur.style.left = `${e.clientX}px`; cur.style.top = `${e.clientY}px`; };
      window.addEventListener("pointermove", move, true);
      window.addEventListener("mousemove", move, true);
      window.addEventListener("pointerdown", (e) => {
        const r = document.createElement("div");
        r.className = "hc-ring"; r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`;
        document.body.appendChild(r); setTimeout(() => r.remove(), 700);
      }, true);
    }, BG);
  }

  private async card(title: string, sub: string, cls: string, logo = false) {
    await this.page.evaluate(async ({ title, sub, cls, logo }) => {
      const t = document.createElement("div");
      t.className = `hc-card ${cls}`; t.innerHTML = `${title}<small>${sub}</small>`;
      if (logo) {
        const img = document.createElement("img");
        img.className = "hc-logo"; img.src = (window as any).__hcLogo.poster;
        await img.decode();
        t.prepend(img);
      }
      document.body.appendChild(t);
    }, { title, sub, cls, logo });
  }

  /** Start the logo animation from its first frame: a fresh blob URL is a new image, so frame 0. */
  private async playLogo() {
    await this.page.evaluate(async () => {
      const img = document.querySelector<HTMLImageElement>(".hc-card.intro .hc-logo");
      if (!img) return;
      const next = new Image();
      next.src = URL.createObjectURL((window as any).__hcLogo.gif);
      await next.decode();
      img.src = next.src;
    });
  }

  private now() { return (Date.now() - this.t0) / 1000; }

  /**
   * Opening card with the logo: solid from the movie's first frame (no fade in), fades out to the app.
   * `during` runs while the card is up, behind the logo's poster frame; the cut drops that stretch,
   * then the logo plays once. The card shows at least `ms` (and the whole logo) in the finished movie.
   */
  async intro(title: string, sub: string, ms = 3_500, during?: () => Promise<void>) {
    await this.card(title, sub, "intro", true);
    this.introAt = this.now();
    if (during) await during();
    await this.playLogo();
    // Keep a moment of poster, then cut to where the animation starts (+0.15 s to reach the screen).
    const from = this.introAt + 0.4, to = this.now() + 0.15;
    if (to - from > 1) this.cut = [+from.toFixed(2), +to.toFixed(2)];
    // Fade out as the logo's last frame ends, before the gif loops back to the plain cube.
    await this.page.waitForTimeout(Math.max(ms, LOGO_MS) - 300);
    await this.page.evaluate(() => document.querySelector(".hc-card.intro")?.classList.add("fade-out"));
    await this.page.waitForTimeout(300);
    await this.page.evaluate(() => document.querySelector(".hc-card.intro")?.remove());
  }

  /** Closing card: fades in and stays until the page closes, the video's last frame. */
  async outro(title: string, sub: string, ms = 4_000) {
    await this.caption("", "", 0);
    await this.card(title, sub, "fade-in");
    await this.page.waitForTimeout(ms);
  }

  /** Caption banner; empty text hides it. */
  async caption(text: string, sub = "", ms = 2_600) {
    await this.page.evaluate(({ text, sub }) => {
      let c = document.getElementById("hc-cap");
      if (!c) { c = document.createElement("div"); c.id = "hc-cap"; document.body.appendChild(c); }
      c.style.display = text ? "" : "none";
      c.innerHTML = text + (sub ? `<small>${sub}</small>` : "");
    }, { text, sub });
    if (ms) await this.page.waitForTimeout(ms);
  }

  async step(n: number, of: number, title: string) {
    await this.page.evaluate(({ label }) => {
      let s = document.getElementById("hc-step");
      if (!s) { s = document.createElement("div"); s.id = "hc-step"; document.body.appendChild(s); }
      s.textContent = label;
    }, { label: `Step ${n} of ${of} · ${title}` });
  }

  /**
   * Info popup: a small "good to know" box, e.g. the kinds of surfaces or tools to pick from.
   * `rows` are [term, explanation]; `where` is the popup's top-left corner (default: the right half of
   * the viewport, clear of the ribbon and the Properties pane). Stays `ms`, then goes away.
   */
  async popup(heading: string, rows: [string, string][], opts: { note?: string; where?: XY; ms?: number } = {}) {
    const where = opts.where ?? { x: 660, y: 200 };
    await this.page.evaluate(({ heading, rows, note, where }) => {
      document.getElementById("hc-pop")?.remove();
      const p = document.createElement("div");
      p.id = "hc-pop"; p.style.left = `${where.x}px`; p.style.top = `${where.y}px`;
      p.innerHTML = `<h4>${heading}</h4><dl>${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>`
        + (note ? `<p>${note}</p>` : "");
      document.body.appendChild(p);
    }, { heading, rows, note: opts.note ?? "", where });
    await this.page.waitForTimeout(opts.ms ?? 6_000);
    await this.page.evaluate(() => document.getElementById("hc-pop")?.remove());
  }

  /** Click p: a coords.ts point (moved to this build's layout), or with `raw` a screen point as is. */
  private async click(p: XY, opts: { shift?: boolean; raw?: boolean }) {
    if (!opts.raw) return at(this.page, p, opts);
    if (opts.shift) await this.page.keyboard.down("Shift");
    await this.page.mouse.click(p.x, p.y);
    if (opts.shift) await this.page.keyboard.up("Shift");
    await settle(this.page);
  }

  /** Glide the cursor to p, pause so the viewer sees where, then click. */
  async go(p: XY, opts: { shift?: boolean; pause?: number; raw?: boolean } = {}) {
    const s = opts.raw ? p : shift(p);
    await this.page.mouse.move(s.x, s.y, { steps: 30 });
    await this.page.waitForTimeout(opts.pause ?? 450);
    await this.click(p, opts);
    await this.page.waitForTimeout(500);
  }

  async typeInto(p: XY, text: string, opts: { raw?: boolean } = {}) {
    const s = opts.raw ? p : shift(p);
    await this.page.mouse.move(s.x, s.y, { steps: 30 });
    await this.page.waitForTimeout(400);
    await this.click(p, opts);
    await this.page.keyboard.press("Control+A");
    await this.page.keyboard.type(text, { delay: 140 });
    await this.page.waitForTimeout(400);
    await this.page.keyboard.press("Enter");
    await settle(this.page, 600);
  }

  /**
   * Run `fn` and drop what it took from the mp4 (all but `keep` ms at its start): for a Generate that
   * freezes the page for a minute. Lands in <name>.json as `cuts`; scripts/help-movie.sh drops them.
   */
  async skipped(fn: () => Promise<void>, keep = 700) {
    const from = this.now() + keep / 1000;
    await fn();
    const to = this.now();
    if (to - from > 1) this.cuts.push([+from.toFixed(2), +to.toFixed(2)]);
  }

  /** Close the page and save <dir>/<name>.webm, plus <name>.json with where the intro starts. */
  async save(dir: string, name: string) {
    fs.mkdirSync(dir, { recursive: true });
    const video = this.page.video()!;
    await this.page.close();
    const webm = path.join(dir, `${name}.webm`);
    await video.saveAs(webm);
    // +0.15 s: the card is in the DOM but the next compositor frame shows it.
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ introAt: +(this.introAt + 0.15).toFixed(2), cut: this.cut, cuts: this.cuts }));
    console.log(`help movie: ${webm}`);
  }
}
