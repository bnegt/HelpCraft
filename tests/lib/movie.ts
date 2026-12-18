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
// Logo: the intro card looks like the YouTube thumbnail: the CamCraft logo (6 s, a cube milled into a
// T) large on the left, the CAMCRAFT tag, title and subtitle on the right, in Noto Sans (fixtures/fonts,
// OFL) on the logo's own background colour. The page only shows the logo's first frame (the poster): a
// video or gif played in the page loses frames while the app is busy, and the video's clock drifts after
// a long setup. The mp4 step plays fixtures/camcraft-logo.mp4 over the poster instead: it finds the
// frame where the card starts to fade and ends the logo there. The .json carries the poster's place on
// screen as `logo`.
//
// Voiceover: `voice(dir)` loads <dir>/durations.json (clip lengths, from scripts/voice-cedar.cjs), and
// `say(id)` starts the clip <dir>/<id>.mp3: it waits for the clip before (and a short gap), logs when this
// one starts, and returns at once so the clicks run under the voice. Popups, the intro and the outro
// hold until the voice has finished. The .json gets `voice: {dir, said: [[t, id]...], fadeAt, outroAt}`
// and the mp4 step mixes the clips in at those times (moved like the picture by the cuts).

const BG = "#16191f";
const FIX = path.join(__dirname, "..", "fixtures");
const LOGO_POSTER = fs.readFileSync(path.join(FIX, "camcraft-logo-poster.png")).toString("base64");
const LOGO_MS = 6_000;
const FONTS = ([["Black", 900], ["Bold", 700], ["SemiBold", 600]] as const)
  .map(([name, weight]) => ({ weight, data: fs.readFileSync(path.join(FIX, "fonts", `NotoSans-${name}.ttf`)).toString("base64") }));

export class Movie {
  private t0 = Date.now();
  private introAt = 0;
  private cut: [number, number] | undefined;
  private cuts: [number, number][] = [];
  private logo: { x: number; y: number; size: number } | undefined;
  private voiceDir = "";
  private clips: Record<string, number> = {};
  private said: [number, string][] = [];
  private speechEnd = 0;
  private fadeAt = 0;
  private outroAt = 0;
  constructor(readonly page: Page) {}

  /** Narrate from <dir>: its durations.json gives each clip's length in seconds. */
  voice(dir: string) {
    this.voiceDir = dir;
    this.clips = JSON.parse(fs.readFileSync(path.join(dir, "durations.json"), "utf8"));
  }

  /** Start clip `id` once the one before has finished; returns as it starts. */
  async say(id: string, gapMs = 350) {
    if (!this.voiceDir) return;
    const len = this.clips[id];
    if (len === undefined) throw new Error(`no voice clip ${id} in ${this.voiceDir}`);
    const wait = (this.speechEnd - this.now()) * 1000 + gapMs;
    if (this.said.length && wait > 0) await this.page.waitForTimeout(wait);
    this.said.push([+this.now().toFixed(2), id]);
    this.speechEnd = this.now() + len;
  }

  /** What is left of the clip that is playing, in ms. */
  speechLeft() { return Math.max(0, (this.speechEnd - this.now()) * 1000); }

  /** Wait until the voice has finished, then `ms` more. */
  async hush(ms = 0) { await this.page.waitForTimeout(this.speechLeft() + ms); }

  /** Call first thing in the test, before open(): the video's zero is close to this. */
  static start(page: Page) { return new Movie(page); }

  async install() {
    await this.page.evaluate((poster) => { (window as any).__hcPoster = `data:image/png;base64,${poster}`; }, LOGO_POSTER);
    await this.page.evaluate(async (fonts) => {
      for (const f of fonts) {
        const bytes = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
        const face = new FontFace("HC Noto", bytes, { weight: String(f.weight) });
        await face.load();
        document.fonts.add(face);
      }
    }, FONTS);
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
        #hc-pop dd i{font-style:normal;color:#ffcc00}
        #hc-pop p{margin:8px 0 0;font-size:13px;color:#8fa0b6}
        .hc-card{position:fixed;inset:0;z-index:40;display:flex;align-items:center;background:${BG};color:#fff;
          font-family:"HC Noto",system-ui,sans-serif;pointer-events:none}
        .hc-logo{width:780px;height:780px;margin-left:-60px;flex:none;
          -webkit-mask-image:radial-gradient(circle closest-side,#000 70%,transparent 100%);
          mask-image:radial-gradient(circle closest-side,#000 70%,transparent 100%)}
        .hc-text{display:flex;flex-direction:column;align-items:flex-start;max-width:620px;margin-left:10px}
        .hc-card.plain .hc-text{margin-left:220px;max-width:1000px}
        .hc-tag{font-weight:700;font-size:34px;letter-spacing:.03em;color:#e8923a}
        .hc-bar{width:100px;height:7px;background:#e8923a;margin:8px 0 26px}
        .hc-title{font-weight:900;font-size:84px;line-height:1.04}
        .hc-card.plain .hc-title{font-size:64px}
        .hc-sub{font-weight:600;font-size:30px;line-height:1.3;color:#b2bece;margin-top:26px}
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
      t.className = `hc-card ${cls}${logo ? "" : " plain"}`;
      t.innerHTML = `<div class="hc-text"><div class="hc-tag">CAMCRAFT</div><div class="hc-bar"></div>`
        + `<div class="hc-title">${title}</div><div class="hc-sub">${sub}</div></div>`;
      if (logo) {
        const img = document.createElement("img");
        img.className = "hc-logo"; img.src = (window as any).__hcPoster;
        await img.decode();
        t.prepend(img);
      }
      document.body.appendChild(t);
    }, { title, sub, cls, logo });
  }

  private now() { return (Date.now() - this.t0) / 1000; }

  /**
   * Opening card with the logo: solid from the movie's first frame (no fade in), fades out to the app.
   * `during` runs while the card is up; the cut drops that stretch. The card then holds long enough
   * for the whole logo (the mp4 step plays it, ending where the card starts to fade) and at least `ms`.
   */
  async intro(title: string, sub: string, ms = 3_500, during?: () => Promise<void>, voice?: string) {
    await this.card(title, sub, "intro", true);
    this.introAt = this.now();
    this.logo = await this.page.evaluate(() => {
      const r = document.querySelector(".hc-card.intro .hc-logo")!.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), size: Math.round(r.width) };
    });
    if (during) {
      await during();
      const from = this.introAt + 0.4, to = this.now();
      if (to - from > 1) this.cut = [+from.toFixed(2), +to.toFixed(2)];
    }
    if (voice) await this.say(voice);
    // After a long setup the video's clock lags this one (about 1.2 s measured), which shortens the
    // card in the movie: hold 1.5 s extra then, so it still outlasts the logo.
    await this.page.waitForTimeout(Math.max(ms, LOGO_MS, this.speechLeft() + 400) + (this.cut ? 1_500 : 300));
    await this.page.evaluate(() => document.querySelector(".hc-card.intro")?.classList.add("fade-out"));
    this.fadeAt = this.now();
    await this.page.waitForTimeout(300);
    await this.page.evaluate(() => document.querySelector(".hc-card.intro")?.remove());
  }

  /** Closing card: fades in and stays until the page closes, the video's last frame. */
  async outro(title: string, sub: string, ms = 4_000, voice?: string) {
    await this.caption("", "", 0);
    await this.card(title, sub, "fade-in");
    this.outroAt = this.now();
    if (voice) await this.say(voice);
    await this.page.waitForTimeout(Math.max(ms, this.speechLeft() + 1_200));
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
  async popup(heading: string, rows: [string, string][], opts: { note?: string; where?: XY; ms?: number; width?: number } = {}) {
    const where = opts.where ?? { x: 660, y: 200 };
    await this.page.evaluate(({ heading, rows, note, where, width }) => {
      document.getElementById("hc-pop")?.remove();
      const p = document.createElement("div");
      p.id = "hc-pop"; p.style.left = `${where.x}px`; p.style.top = `${where.y}px`;
      if (width) p.style.width = `${width}px`;
      p.innerHTML = `<h4>${heading}</h4><dl>${rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join("")}</dl>`
        + (note ? `<p>${note}</p>` : "");
      document.body.appendChild(p);
    }, { heading, rows, note: opts.note ?? "", where, width: opts.width ?? 0 });
    await this.page.waitForTimeout(Math.max(opts.ms ?? 6_000, this.speechLeft() + 700));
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
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({
      introAt: +(this.introAt + 0.15).toFixed(2), cut: this.cut, cuts: this.cuts, logo: this.logo,
      ...(this.voiceDir ? { voice: { dir: path.basename(this.voiceDir), said: this.said,
        fadeAt: +this.fadeAt.toFixed(2), outroAt: +this.outroAt.toFixed(2) } } : {}),
    }));
    console.log(`help movie: ${webm}`);
  }
}
