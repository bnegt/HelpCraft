import type { Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { open, settle } from "./camcraft";
import type { XY } from "./coords";
import { Movie } from "./movie";
import { props125, setUp } from "./v032";

export const VIDEO = { mode: "on", size: { width: 1440, height: 900 } } as const;
const RAW = { raw: true };
export const point = (x: number, y: number): XY => ({ x, y });
/** The CamCraft version being recorded: the build's slug in BASE_URL (…/v0.32.0/), as the movie's caption shows it. */
export const version = () => process.env.BASE_URL?.match(/\/(v\d+\.\d+\.\d+)\/?$/)?.[1] ?? "main";
/** What differs between CamCraft versions: the setup behind the card, Generate, and the ribbon group. */
export interface DeepDiveBuild {
  setUp?: (page: Page) => Promise<void>;
  /** Generate in the Properties pane, at 125 %. */
  generateAt?: XY;
  /** The ribbon group named in the first caption ("2D", "Drill"). */
  group?: string;
  /** Run after Ctrl + =, before the first chapter: to frame the feature. */
  after125?: (page: Page) => Promise<void>;
}

export const whatWhen = (what: string, when: string) => `${what}<br><i>When:</i> ${when}`;

/**
 * The deep dive's start: intro card, 125 % interface, its ribbon button. With `voice` (a folder under
 * fixtures/voice, scripts/voice-clips.cjs) the movie is narrated: the clips "intro", "scale" and "what"
 * play on the card, on the scale step and on the ribbon click; `say(id)` plays the others.
 */
export async function beginDeepDive(page: Page, name: string, title: string, ribbon: XY, chapters = 7, voice?: string,
  build: DeepDiveBuild = {}) {
  const doSetUp = build.setUp ?? setUp;
  const generateAt = build.generateAt ?? props125.generate;
  const out = fs.existsSync("/out") ? "/out/help" : path.join(__dirname, "..", "test-results", "help");
  fs.mkdirSync(out, { recursive: true });
  const mv = Movie.start(page);
  if (voice) mv.voice(path.join(__dirname, "..", "fixtures", "voice", voice));
  const say = (id: string) => mv.say(id);
  await open(page, { layout: false });
  await mv.install();
  await page.mouse.move(720, 450);
  await mv.intro(`Deep dive: ${title}`, `Every setting of ${title}: what it changes, and when to use it`,
    4_000, () => doSetUp(page), voice && "intro");

  if (voice) await say("scale");
  await mv.caption("Press <b>Ctrl</b> + <b>=</b> for a larger Properties pane",
    `CamCraft ${version()} · 125 % interface scale`, 2_500);
  await page.keyboard.press("Control+Equal");
  await settle(page, 1_000);
  if (build.after125) await build.after125(page);
  await mv.hush();

  const popup = (heading: string, rows: [string, string][]) =>
    mv.popup(heading, rows, { where: point(312, 150), width: 720, ms: 4_000 + 2_400 * rows.length });
  const caption = (text: string, sub: string, ms: number) => mv.caption(text, sub, ms);
  const go = (x: number, y: number, shift = false) => mv.go(point(x, y), { ...RAW, shift });
  const type = (x: number, y: number, value: string) => mv.typeInto(point(x, y), value, RAW);
  /** A new chapter: its badge, and the last caption cleared (it belonged to the chapter before). */
  const step = async (n: number, heading: string) => { await mv.caption("", "", 0); await mv.step(n, chapters, heading); };
  /** Generate; with `voice`, that clip plays over the result and the caption holds until it ends. */
  const generate = async (label: string, caption: string, sub = "", voice?: string) => {
    await mv.caption("Click <b>Generate</b>", "", 700);
    // Gather the raw UI immediately after each Generate for review.
    await mv.go(generateAt, RAW);
    await settle(page, 2_500);
    await page.screenshot({ path: path.join(out, `${name}-${label}.png`) });
    if (voice) await say(voice);
    await mv.caption(caption, sub, Math.max(3_900, mv.speechLeft() + 600));
  };
  const top = (tool = whatWhen("A flat end mill or bull-nose.",
    "Choose a diameter that fits the tightest feature and flutes that reach the cut.")) => popup("The top of the page", [
    ["Tool", tool],
    ["Coolant", "Off, Flood, Mist, Air or Through tool. Match the tooling, material and machine."],
    ["Source", "Stock, a model or a placed profile. It determines what the operation works from."],
    ["Setup", "The operation's stock and work offset."],
    ["Status", "Whether a path was generated, needs regeneration or was refused."],
  ]);
  const heights = () => popup("Heights · references", [
    ["Tilted plane (3+2)", "Uses an indexed tool plane on a machine that supports it."],
    ["Clearance Z", "The high travel plane. Set above the fixtures."],
    ["Retract Z", "A lower travel plane when a link calls for it."],
    ["Top Z / Bottom Z", "The top of the cut and its final depth."],
    ["From / Offset", "Add an offset to a fixed value, a stock or model height, work offset or selection. Check the resulting Z."],
  ]);
  const feeds = async () => {
    await popup("Feeds", [
      ["Feed / Plunge feed", "Cutting travel and straight descent, in mm/min in this document."],
      ["Climb milling", "Switches cutting direction between climb and conventional."],
      ["Workpiece / Tool material / Flutes", "Inputs to the suggested spindle speed and cutting feed."],
      ["Spindle speed / Apply suggestion", "Set RPM directly or apply the calculated feed and speed, then check the machine and cutter limits."],
    ]);
  };
  const finish = async (next: string, voiceId?: string) => {
    await mv.outro(`Deep dive: ${title}`, next, 4_000, voiceId);
    await mv.save(out, name);
  };

  await step(1, `${title} and the top of its page`);
  if (voice) await say("what");
  await mv.caption(`<b>${build.group ?? "2D"}</b> → <b>${title}</b>`, "", 900);
  await mv.go(ribbon, RAW);
  const hush = (ms = 0) => mv.hush(ms);
  return { go, type, step, popup, caption, generate, top, heights, feeds, finish, say, hush };
}
