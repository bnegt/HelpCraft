#!/usr/bin/env node
// scripts/voice-clips.cjs tests/fixtures/voice/<name>: make the voice clips of a narrated help movie.
//
// <dir>/script.json: {engine, voice, speed, prompt, lines: [[id, text]...]}. Each line becomes <dir>/<id>.mp3,
// with the silence at both ends trimmed. engine "kokoro": the local Kokoro-FastAPI server (docker container
// kokoro-tts, http://127.0.0.1:8880/v1, or VOICE_URL), voice e.g. bm_george; nothing leaves the machine.
// engine "openai": the OpenAI voices (Cedar, as in the CNC tooling video), see below. A clip already there is kept: delete it to make it again (after changing its text,
// or when a take sounds wrong). Then <dir>/durations.json gets every clip's length, which the spec reads
// (tests/lib/movie.ts say()), and <dir>/takes.json the text each clip was made from, so a changed line shows.
// With OPENAI_API_KEY set the clips come from the OpenAI API (gpt-4o-mini-tts, the same voices and the same
// prompt as instructions); without it from the openai.fm demo page, which refuses (429) when asked too often.
// Run from the repo root, with Chromium at /usr/bin/chromium and tests/node_modules installed.
const { readFileSync, writeFileSync, existsSync, unlinkSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require(resolve("tests/node_modules/playwright"));

const dir = resolve(process.argv[2] || "tests/fixtures/voice/deepdive-adaptive");
// The house voice: Kokoro's am_eric, for every narrated movie unless its script.json names another.
const script = { engine: "kokoro", voice: "am_eric", ...JSON.parse(readFileSync(join(dir, "script.json"), "utf8")) };
const takesFile = join(dir, "takes.json");
const takes = existsSync(takesFile) ? JSON.parse(readFileSync(takesFile, "utf8")) : {};

const ffmpeg = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const seconds = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim();

/** Trim the silence at both ends of `raw` (keep 0.05 s), so the clip starts with its first word. */
function finish(raw, id, text) {
  const trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05";
  ffmpeg("-i", raw, "-af", `${trim},areverse,${trim},areverse`, "-c:a", "libmp3lame", "-q:a", "2", join(dir, `${id}.mp3`));
  unlinkSync(raw);
  takes[id] = `${script.voice}: ${text}`;
  writeFileSync(takesFile, JSON.stringify(takes, null, 1) + "\n");
  console.log(`${id}: ${seconds(join(dir, `${id}.mp3`)).toFixed(2)} s`);
}

async function viaApi(todo) {
  const local = script.engine === "kokoro" && (process.env.VOICE_URL || "http://127.0.0.1:8880/v1");
  for (const [id, text] of todo) {
    const r = local
      ? await fetch(`${local.replace(/\/$/, "")}/audio/speech`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "kokoro", voice: script.voice, input: text, speed: script.speed ?? 1,
          response_format: "mp3" }),
      })
      : await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: script.voice.toLowerCase(), input: text,
          instructions: script.prompt, response_format: "mp3" }),
      });
    if (!r.ok) throw Error(`${id}: speech API ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const raw = join(dir, `${id}.raw.mp3`);
    writeFileSync(raw, Buffer.from(await r.arrayBuffer()));
    finish(raw, id, text);
  }
}

(async () => {
  for (const [id, text] of script.lines)
    if (existsSync(join(dir, `${id}.mp3`)) && takes[id] !== undefined && takes[id] !== `${script.voice}: ${text}`)
      console.log(`${id}: the text or voice changed since this clip was made: delete ${id}.mp3 to make it again`);
  const todo = script.lines.filter(([id]) => !existsSync(join(dir, `${id}.mp3`)));
  if (todo.length && (script.engine === "kokoro" || process.env.OPENAI_API_KEY)) await viaApi(todo);
  else if (todo.length) {
    const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
    try {
      const page = await browser.newPage({ acceptDownloads: true });
      // The demo answers 429 when asked too often: stop then, rather than wait for a download that never comes.
      let refused = 0;
      page.on("response", (r) => { if (r.url().includes("/api/generate") && r.status() === 429) refused = 429; });
      await page.goto("https://www.openai.fm/", { timeout: 30_000 });
      const box = page.locator("#prompt");
      await box.waitFor({ timeout: 20_000 });
      await page.getByText(script.voice, { exact: true }).click();
      await page.locator("#input").fill(script.prompt);
      for (const [id, text] of todo) {
        await box.fill(text);
        if (await box.inputValue() !== text) throw Error(`openai.fm did not take the whole line ${id}`);
        const incoming = page.waitForEvent("download", { timeout: 90_000 });
        await page.getByRole("button", { name: "Download", exact: true }).click({ timeout: 20_000 });
        const dl = await Promise.race([incoming, (async () => {
          while (!refused) await page.waitForTimeout(250);
          throw Error(`${id}: openai.fm answered 429 (too many requests): try again later; the clips made so far are kept`);
        })()]);
        const err = await dl.failure();
        if (err) throw Error(`${id}: ${err}`);
        const raw = join(dir, `${id}.raw.mp3`);
        await dl.saveAs(raw);
        finish(raw, id, text);
        await page.waitForTimeout(4_000);
      }
    } finally { await browser.close(); }
  }
  const durations = Object.fromEntries(script.lines.map(([id]) => [id, +seconds(join(dir, `${id}.mp3`)).toFixed(3)]));
  writeFileSync(join(dir, "durations.json"), JSON.stringify(durations, null, 1) + "\n");
  const total = Object.values(durations).reduce((a, b) => a + b, 0);
  console.log(`${Object.keys(durations).length} clips, ${total.toFixed(1)} s of voice`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
