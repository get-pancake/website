#!/usr/bin/env node
/**
 * Home scheme stills: redraws the still pictures of the homepage's scenes and of the use case pages
 * (public/lp-scheme/still) from the scenes themselves, and notes where their tags stand
 * (components/sections/warehouse/stills.json).
 *
 *   node scripts/home-scheme-stills.mjs            # every still
 *   node scripts/home-scheme-stills.mjs churn      # only that one
 *   node scripts/home-scheme-stills.mjs small      # the small ones alone (-480), from the pictures that are there
 *   node scripts/home-scheme-stills.mjs pieces     # the small things alone (public/lp-scheme/piece)
 *   node scripts/home-scheme-stills.mjs pieces robot floor-pink   # only those, new ones too
 *
 * Run it after a change to a scene, with the site running (npm run dev). ORIGIN says where, if it
 * is not http://localhost:3000. A still is the picture of one moment (`at`, in stills.json), and the
 * live scene starts at that same moment so that it takes over without a jump: a still that is out of
 * date shows as a jump when the scene starts.
 *
 * How: it opens the scene alone at that moment (/lp-dev/home-scheme?t=) in a headless Chromium, and encodes what the scene
 * drew as WebP in that browser, on a transparent background. On a Mac it draws with the graphics
 * card, in seconds; elsewhere in software, in minutes.
 *
 * It needs Playwright, which this repository does not depend on:
 * npm install --no-save playwright && npx playwright install chromium
 * PLAYWRIGHT_MODULE and CHROMIUM_PATH point at another copy of Playwright and of Chromium.
 */
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public/lp-scheme/still");
const PIECES = join(ROOT, "public/lp-scheme/piece");
const NOTES = join(ROOT, "components/sections/warehouse/stills.json");
const ORIGIN = process.env.ORIGIN || "http://localhost:3000";
const QUALITY = 0.82;
/** the main scene for a sharp screen, for a plain one and for a phone; the steps of the product page's tour (base/tour.js) and the use cases for a
    computer and for a phone */
const TOUR = /^tour-(\d)$/;
const SIZES = (id) =>
  id === "base" ? [["base", 1280, 2], ["base-1280", 1280, 1], ["base-small", 640, 2]] : TOUR.test(id) ? [[id, 760, 2], [`${id}-small`, 400, 2]] : [[id, 960, 2], [`${id}-1280`, 640, 2]];
/** a use case is also shown small, in the list on a phone: the same picture, made from the -1280 one */
const SMALL = 480;
const hasSmall = (id) => id !== "base" && !TOUR.test(id);
/** the scene that draws it, and how the page that shows it alone calls it */
const sceneOf = (id) => (TOUR.test(id) ? "tour" : id);
const asked = (id) => (id === "base" ? "" : TOUR.test(id) ? `tour=${id.match(TOUR)[1]}&` : `case=${id}&`);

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
const alone = process.argv[2] === "pieces";
const smallAlone = process.argv[2] === "small";
const wanted = alone || smallAlone ? [] : process.argv[2] ? [process.argv[2]] : Object.keys(notes);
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
    // the page alone: nothing is asked of anybody else
    await context.route((url) => url.origin !== new URL(ORIGIN).origin, (route) => route.abort());
    const page = await context.newPage();
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    try {
      await page.goto(`${ORIGIN}/lp-dev/home-scheme?${asked(id)}t=${notes[id].at}`, { timeout: 120_000 });
      await page.addStyleTag({ content: `:is(.hs-base__stage, .hs-scene) { width: ${width}px !important }` });
      await page.waitForFunction((scene) => window.__scenes?.[scene], sceneOf(id), { timeout: 180_000 });
      const { webp, tags } = await page.evaluate(
        async ([scene, at, quality]) => {
          window.__scenes[scene].seek(at);
          const box = document.querySelector(scene === "base" ? ".hs-base__stage" : ".hs-scene");
          const shown = [...box.querySelectorAll("[data-tag]")].filter((tag) => tag.style.visibility === "visible");
          return {
            webp: box.querySelector("canvas").toDataURL("image/webp", quality).split(",")[1],
            tags: Object.fromEntries(shown.map((tag) => [tag.dataset.tag, [...["--x", "--y", "--on"].map((key) => parseFloat(tag.style.getPropertyValue(key))), ...[...tag.querySelectorAll("[data-words]")].map((words) => words.textContent)]])),
          };
        },
        [sceneOf(id), notes[id].at, QUALITY],
      );
      if (problems.length) throw new Error(problems[0]);
      const bytes = Buffer.from(webp, "base64");
      writeFileSync(join(OUT, `${name}.webp`), bytes);
      if (id !== "base" && !TOUR.test(id)) notes[id].tags = tags;
      console.log(`${`${name}.webp`.padEnd(18)} ${width * scale} px  ${Math.round(bytes.length / 1024)} kB  ${Object.keys(tags).join(", ")}`);
    } catch (error) {
      errors++;
      console.error(`${name}: ${error.message.split("\n")[0]}`);
    }
    await context.close();
  }
}
for (const id of (smallAlone ? Object.keys(notes) : wanted).filter(hasSmall)) {
  const page = await browser.newPage();
  try {
    const webp = await page.evaluate(
      async ([from, width, quality]) => {
        const picture = await createImageBitmap(await (await fetch(from)).blob());
        const canvas = Object.assign(document.createElement("canvas"), { width, height: Math.round((picture.height * width) / picture.width) });
        const pen = canvas.getContext("2d");
        pen.imageSmoothingQuality = "high";
        pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/webp", quality).split(",")[1];
      },
      [`data:image/webp;base64,${readFileSync(join(OUT, `${id}-1280.webp`)).toString("base64")}`, SMALL, QUALITY],
    );
    const bytes = Buffer.from(webp, "base64");
    writeFileSync(join(OUT, `${id}-${SMALL}.webp`), bytes);
    console.log(`${`${id}-${SMALL}.webp`.padEnd(18)} ${SMALL} px  ${Math.round(bytes.length / 1024)} kB`);
  } catch (error) {
    errors++;
    console.error(`${id}-${SMALL}: ${error.message.split("\n")[0]}`);
  }
  await page.close();
}
const pieces = process.argv.slice(3).length ? process.argv.slice(3) : readdirSync(PIECES).map((file) => file.replace(".webp", ""));
for (const name of alone ? pieces : []) {
  const context = await browser.newContext({ viewport: { width: 700, height: 600 }, deviceScaleFactor: name.startsWith("floor-") ? 1.4 : name === "robot" ? 1.2 : 0.8 });
  await context.route((url) => url.origin !== new URL(ORIGIN).origin, (route) => route.abort());
  const page = await context.newPage();
  try {
    await page.goto(`${ORIGIN}/lp-dev/home-scheme?piece=${name}`, { timeout: 120_000 });
    await page.waitForFunction(() => document.querySelector(".hs-piece[data-live] canvas"), undefined, { timeout: 180_000 });
    const webp = await page.evaluate(async (quality) => {
      await new Promise((drawn) => setTimeout(drawn, 400));
      return document.querySelector(".hs-piece canvas").toDataURL("image/webp", quality).split(",")[1];
    }, QUALITY);
    writeFileSync(join(PIECES, `${name}.webp`), Buffer.from(webp, "base64"));
    console.log(`${name}.webp`);
  } catch (error) {
    errors++;
    console.error(`${name}: ${error.message.split("\n")[0]}`);
  }
  await context.close();
}
await browser.close();
// only the ones drawn here change: two runs at the same time do not undo each other
const all = { ...JSON.parse(readFileSync(NOTES, "utf8")), ...Object.fromEntries(wanted.map((id) => [id, notes[id]])) };
writeFileSync(NOTES, `${JSON.stringify(all, null, 2).replace(/\[\s+([^\]]*?)\s+\]/g, (_, list) => `[${list.replace(/\s+/g, " ")}]`)}\n`);
console.log(`home-scheme-stills: done, ${errors} error(s)`);
process.exit(errors ? 1 : 0);
