#!/usr/bin/env node
/**
 * Home scheme stills: redraws the still pictures of the homepage scheme (public/lp-scheme/still)
 * from the scenes themselves, and notes where their tags stand (app/lp-dev/home-scheme/stills.json).
 *
 *   node scripts/home-scheme-stills.mjs            # every still
 *   node scripts/home-scheme-stills.mjs churn      # only that one
 *
 * Run it after a change to a scene, with the site running (npm run dev). ORIGIN says where, if it
 * is not http://localhost:3000. A still is the picture of one moment (`at`, in stills.json), and the
 * live scene starts at that same moment so that it takes over without a jump: a still that is out of
 * date shows as a jump when the scene starts.
 *
 * How: it opens the mock at that moment (?t=) in a headless Chromium, and encodes what the scene
 * drew as WebP in that browser, on a transparent background. On a Mac it draws with the graphics
 * card, in seconds; elsewhere in software, in minutes.
 *
 * It needs Playwright, which this repository does not depend on:
 * npm install --no-save playwright && npx playwright install chromium
 * PLAYWRIGHT_MODULE and CHROMIUM_PATH point at another copy of Playwright and of Chromium.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public/lp-scheme/still");
const NOTES = join(ROOT, "app/lp-dev/home-scheme/stills.json");
const ORIGIN = process.env.ORIGIN || "http://localhost:3000";
const QUALITY = 0.82;
/** the main scene for a sharp screen, for a plain one and for a phone (where it has no name plates:
    SMALL, in base/layout.js); the use cases for a computer and for a phone */
const SIZES = (id) => (id === "base" ? [["base", 1280, 2], ["base-1280", 1280, 1], ["base-small", 640, 2]] : [[id, 960, 2], [`${id}-1280`, 640, 2]]);

const fail = (message) => {
  console.error(`home-scheme-stills: ${message}`);
  process.exit(1);
};
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright"));
} catch {
  fail("Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium");
}

const notes = JSON.parse(readFileSync(NOTES, "utf8"));
const wanted = process.argv[2] ? [process.argv[2]] : Object.keys(notes);
if (!wanted.every((id) => notes[id])) fail(`no still is named "${process.argv[2]}". The names: ${Object.keys(notes).join(", ")}`);

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
let errors = 0;
for (const id of wanted) {
  for (const [name, width, scale] of SIZES(id)) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: scale });
    // the mock alone: nothing is asked of anybody else
    await context.route((url) => url.origin !== new URL(ORIGIN).origin, (route) => route.abort());
    const page = await context.newPage();
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    try {
      await page.goto(`${ORIGIN}/lp-dev/home-scheme?${id === "base" ? "" : `case=${id}&`}t=${notes[id].at}`, { timeout: 120_000 });
      await page.addStyleTag({ content: `:is(.hs-base__stage, .hs-scene) { width: ${width}px !important }` });
      await page.waitForFunction((scene) => window.__scenes?.[scene], id, { timeout: 180_000 });
      const { webp, tags } = await page.evaluate(
        async ([scene, at, quality]) => {
          window.__scenes[scene].seek(at);
          const box = document.querySelector(scene === "base" ? ".hs-base__stage" : ".hs-scene");
          const shown = [...box.querySelectorAll("[data-tag]")].filter((tag) => tag.style.visibility === "visible");
          return {
            webp: box.querySelector("canvas").toDataURL("image/webp", quality).split(",")[1],
            tags: Object.fromEntries(shown.map(({ dataset, style }) => [dataset.tag, ["--x", "--y", "--on"].map((key) => parseFloat(style.getPropertyValue(key)))])),
          };
        },
        [id, notes[id].at, QUALITY],
      );
      if (problems.length) throw new Error(problems[0]);
      const bytes = Buffer.from(webp, "base64");
      writeFileSync(join(OUT, `${name}.webp`), bytes);
      if (id !== "base") notes[id].tags = tags;
      console.log(`${`${name}.webp`.padEnd(18)} ${width * scale} px  ${Math.round(bytes.length / 1024)} kB  ${Object.keys(tags).join(", ")}`);
    } catch (error) {
      errors++;
      console.error(`${name}: ${error.message.split("\n")[0]}`);
    }
    await context.close();
  }
}
await browser.close();
writeFileSync(NOTES, `${JSON.stringify(notes, null, 2).replace(/\[\s+([^\]]*?)\s+\]/g, (_, list) => `[${list.replace(/\s+/g, " ")}]`)}\n`);
console.log(`home-scheme-stills: done, ${errors} error(s)`);
process.exit(errors ? 1 : 0);
