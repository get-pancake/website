#!/usr/bin/env node
/**
 * Puts the Aeonik files in app/fonts/licensed/, where app/layout.tsx loads them.
 *
 * Aeonik is a commercial typeface: its files can't be published, and this repository is public.
 * Git ignores that folder, and next.config.mjs runs this script before every compile. Each file
 * comes from the first place that has it:
 *   1. the folder itself, from an earlier run
 *   2. LICENSED_FONTS_DIR, or the main checkout when this one is a git worktree
 *   3. on Vercel, the project's private Blob store (Storage, pancake-fonts)
 *
 * A file counts only with the fingerprint listed below. On Vercel, a missing file stops the build:
 * the site never ships in the wrong font. Anywhere else Geist stands in, so that someone without
 * access can still run the site.
 *
 * To add a cut: upload it to the store's aeonik folder from the Vercel dashboard, list its
 * fingerprint here (`shasum -a 256 <file>`) and declare it in app/layout.tsx.
 *
 * The three files in SHARED also go to public/fonts/, which git ignores too. The builds of
 * app.pancake.ai and admin.pancake.ai copy them from https://pancake.ai/fonts/.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const FILES = {
  "Aeonik-Regular.woff2": "fa8548a5ff6ceb1ea70556fad9ac82e7057f0917aa3367c2a59e51af8fcaddc5",
  "Aeonik-Medium.woff2": "20e7a4ec9cf5ba38ab8c71b34e89e50fd1bc25c75e9f50888e6830edc938dc44",
  "AeonikPro-SemiBold.woff2": "8f172334a6a3c0d741996c2abdd63e10c375c252aa02fc7065b6f097fb629c8d",
  "Aeonik-Bold.woff2": "8ee3a3b02fc89358243e90e5f3f59085913814c7ce8847cbd266579e74e46d05",
  "AeonikFono-Regular.woff2": "2b31d67641035ed4948b2b07c8eae034e8ec732c808d9e7a18306ff0d24133c3",
  "AeonikFono-Medium.woff2": "26bbd5b35105416eb45ffc1a7c6bb5b7110a5ba4cf783b27e21c3e54ed1e90b6",
  "AeonikFono-SemiBold.woff2": "cbec3ab7fc198097df375aaa1dc83b41f51c1ba451e53f78143ef99ed67b4a0e",
  "AeonikFono-Bold.woff2": "842742d735588afe0c6d6026f1771cf5c94650e8e8200d6eb6afc704543be684",
  "AeonikCondensedPro-Regular.woff2": "19c9127c5267cf0b761d7aa3c14e35b007d5bb2fb470f38bde18dd5786ccd6aa",
  "AeonikCondensedPro-Medium.woff2": "9cf7394cf0cbd596931d244ecc667175581c8dafa59b87a4e3edc4f2d41945d8",
  "AeonikCondensedPro-SemiBold.woff2": "932780bc974092f54569f77946f6c0f1e131c391f82da14603b90fee45f1ab8f",
  "AeonikCondensedPro-Bold.woff2": "f8f12d61cb02bde728fde61af5b73636c7c82470f0a6643f65fd2e15ae2e1739",
  "AeonikCondensedPro-Black.woff2": "b28be19cd8735a49cbb95ab697d4e7e69f2e818bd4969550b268266a535dd664",
};

const SHARED = ["Aeonik-Regular.woff2", "Aeonik-Medium.woff2", "Aeonik-Bold.woff2"];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = path.join(ROOT, "app/fonts/licensed");
const STAND_IN = path.join(ROOT, "app/fonts/geist/Geist-Variable-latin.woff2");
const PUBLIC = path.join(ROOT, "public/fonts");

const isLicensed = (name, body) => createHash("sha256").update(body).digest("hex") === FILES[name];

/** A folder on this computer. */
const folder = (dir) => (name) => readFile(path.join(dir, name)).catch(() => null);

/** The main checkout's fonts, seen from a worktree. */
function mainCheckout() {
  try {
    const git = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return path.join(path.dirname(git.trim()), "app/fonts/licensed");
  } catch {
    return HOME;
  }
}

let storeAnswer = "no store is connected (BLOB_STORE_ID is not set)";
/** The private store. Three tries, because one dropped request must not stop a release. */
async function store(name) {
  const id = process.env.BLOB_STORE_ID?.replace(/^store_/, "");
  const token = process.env.VERCEL_OIDC_TOKEN;
  if (!id || !token) return null;
  for (let left = 3; left > 0; left -= 1) {
    try {
      const answer = await fetch(`https://${id}.private.blob.vercel-storage.com/aeonik/${name}`, {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(20_000),
      });
      if (answer.ok) return Buffer.from(await answer.arrayBuffer());
      storeAnswer = `the store answered ${answer.status} for ${name}`;
    } catch (error) {
      storeAnswer = `the store did not answer for ${name} (${error.message})`;
    }
    if (left > 1) await sleep(1000);
  }
  return null;
}

const elsewhere = [folder(process.env.LICENSED_FONTS_DIR || mainCheckout()), store];

/** Puts one file in place. False when no source has it. */
async function bring(name) {
  const body = await folder(HOME)(name);
  if (body && isLicensed(name, body)) return true;
  for (const source of elsewhere) {
    const found = await source(name);
    if (!found) continue;
    if (isLicensed(name, found)) {
      await writeFile(path.join(HOME, name), found);
      return true;
    }
    storeAnswer = `${name} was found with another fingerprint`;
  }
  return false;
}

await mkdir(HOME, { recursive: true });
const names = Object.keys(FILES);
const inHand = await Promise.all(names.map(bring));
const missing = names.filter((_, index) => !inHand[index]);

// VERCEL alone can come from a pulled .env.local. Only a build on Vercel has CI as well.
if (missing.length && process.env.VERCEL && process.env.CI) {
  console.error(`The Aeonik fonts are missing (${missing.length} of ${names.length}): ${storeAnswer}. See scripts/licensed-fonts.mjs.`);
  process.exit(1);
}
if (missing.length) {
  await Promise.all(missing.map((name) => copyFile(STAND_IN, path.join(HOME, name))));
  console.warn(`\n  Geist stands in for Aeonik here (${missing.length} of ${names.length} files): ${storeAnswer}.\n  Headlines will look and wrap differently from pancake.ai. See scripts/licensed-fonts.mjs.\n`);
}
await mkdir(PUBLIC, { recursive: true });
await Promise.all(SHARED.map((name) => copyFile(path.join(HOME, name), path.join(PUBLIC, name))));
// Next caches the compiled font rules without watching the files. The note says which files the cache
// was made with: with others in place, the cache goes.
const cache = path.join(ROOT, ".next/cache");
const note = path.join(cache, "licensed-fonts.json");
const inPlace = JSON.stringify({ ...FILES, ...Object.fromEntries(missing.map((name) => [name, "Geist"])) });
if ((await readFile(note, "utf8").catch(() => "")) !== inPlace) {
  await rm(path.join(cache, "webpack"), { recursive: true, force: true });
  await mkdir(cache, { recursive: true });
  await writeFile(note, inPlace);
}
