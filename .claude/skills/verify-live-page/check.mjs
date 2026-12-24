#!/usr/bin/env node
/**
 * Opens pages the way a visitor does, on a computer and on a phone, and says what is wrong:
 * a page that does not load, errors, missing pictures, content wider than the screen, words that
 * do not fit in the menu and, on pancake.ai, analytics and ad tags that the security header blocks
 * (lib/document-policy.mjs).
 *
 *   node .claude/skills/verify-live-page/check.mjs                    the main pages, live
 *   node .claude/skills/verify-live-page/check.mjs /pricing /demo     only these pages, live
 *   node .claude/skills/verify-live-page/check.mjs --site=<address> /pricing
 *                                                     on a local copy
 *
 * Exit code: 0 all good, 1 something is wrong, 2 the check could not run.
 *
 * A check never counts as a visit. The tags load for real, but this script answers what they
 * send (HITS), so nothing reaches the reports. It loads each page once per screen: many requests
 * in a row make Vercel challenge the whole network, so never run it in a loop.
 *
 * Needs Node 22 or later and Google Chrome (CHROME_PATH points at another copy). No packages.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { GA4_SERVER_ORIGIN, GOOGLE_TAG_GATEWAY_PATH } from "../../../lib/analytics/google-tag-gateway.mjs";
import {
  ANALYTICS_INGEST_ORIGIN,
  LEADJOURNEY_ORIGIN,
  POSTHOG_ORIGIN,
  PRODUCTION_SITE_HOSTS,
} from "../../../lib/site-config.mjs";

/** One page of each kind: the blog gets its security header another way than the rest of the site. */
const MAIN_PAGES = [
  "/", "/pricing", "/demo", "/use-cases", "/use-cases/warm-contacts", "/claude", "/compare", "/blog", "/blog/ai-gtm",
];

const SCREENS = [
  { name: "computer", width: 1440, height: 900, scale: 1, mobile: false, tile: 460 },
  { name: "phone", width: 390, height: 844, scale: 2, mobile: true, tile: 222 },
];

/** How many screens to scroll through at most. The longest page, /blog on a phone, takes fewer. */
const MAX_STOPS = 60;

/**
 * The tags pancake.ai runs. `loads`: a file or a hit the page requests when the tag starts.
 * `sends`: where the tag reports, tried from inside the page, because several tags stay silent
 * when they notice a robot. `inline`: how to recognise the tag when its inline code is blocked.
 */
const TAGS = [
  { name: "Google Tag Manager", loads: new RegExp(`${GOOGLE_TAG_GATEWAY_PATH}\\?id=GTM-`), sends: {} },
  { name: "Google Analytics", loads: new RegExp(`^${GA4_SERVER_ORIGIN}/g/collect`), sends: { fetch: `${GA4_SERVER_ORIGIN}/g/collect` } },
  { name: "PostHog", loads: new RegExp(`^${POSTHOG_ORIGIN}/`), sends: { fetch: `${POSTHOG_ORIGIN}/e/` } },
  { name: "Pancake's own tracking", loads: /\/pancake-attribution\.min\.js/, sends: { fetch: `${ANALYTICS_INGEST_ORIGIN}/analytics/acquisition-touch` } },
  { name: "LeadJourney", loads: new RegExp(`^${LEADJOURNEY_ORIGIN}/package/`), sends: { fetch: `${LEADJOURNEY_ORIGIN}/api/v1/track/lead/` } },
  { name: "Meta", loads: /\/\/connect\.facebook\.net\/.*fbevents\.js/, sends: { image: "https://www.facebook.com/tr/" }, inline: /fbq/ },
  { name: "LinkedIn", loads: /\/\/snap\.licdn\.com\//, sends: { image: "https://px.ads.linkedin.com/collect" }, inline: /lintrk|_linkedin/ },
  { name: "Google Ads", loads: /\/ccm\/(s\/)?collect|\/pagead\//, sends: { fetch: "https://www.google.com/ccm/collect", image: "https://ad.doubleclick.net/ccm/s/collect" } },
  { name: "X", loads: /\/\/static\.ads-twitter\.com\//, sends: { image: "https://t.co/i/adsct" }, inline: /twq/ },
  { name: "Reddit", loads: /\/\/www\.redditstatic\.com\//, sends: { image: "https://alb.reddit.com/rp.gif" }, inline: /rdt/ },
];

/** What this script answers itself instead of the real tools. */
const HITS = [
  `${GA4_SERVER_ORIGIN}/*collect*`, `https://*${GOOGLE_TAG_GATEWAY_PATH}/*collect*`, `https://*${GOOGLE_TAG_GATEWAY_PATH}/*ccm*`,
  `${POSTHOG_ORIGIN}/e/*`, `${POSTHOG_ORIGIN}/i/*`, `${POSTHOG_ORIGIN}/s/*`,
  `${ANALYTICS_INGEST_ORIGIN}/*`,
  `${LEADJOURNEY_ORIGIN}/api/v1/track/*`,
  "https://www.facebook.com/*", "https://*.linkedin.com/*",
  "https://www.google.com/*", "https://*.doubleclick.net/*", "https://www.googleadservices.com/*",
  "https://*.google-analytics.com/*", "https://analytics.google.com/*",
  "https://t.co/*", "https://analytics.twitter.com/*", "https://alb.reddit.com/*",
].map((urlPattern) => ({ urlPattern }));

/** Error logs of LeadJourney and Meta. Meta writes to its own when it notices this robot. */
const EXPECTED_BLOCKS = /betterstackdata\.com|connect\.facebook\.net\/+log\//;

const CHROMES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

/** The check could not run: says why, without a stack trace. */
class Stop extends Error {}

/** Starts a separate Chrome and speaks to it over its debugging socket. */
async function startChrome() {
  const program = CHROMES.find((path) => path && existsSync(path));
  if (!program) throw new Stop("Google Chrome was not found. Set CHROME_PATH to its program file.");
  const profile = mkdtempSync(join(tmpdir(), "verify-live-page-chrome-"));
  const chrome = spawn(program, [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--mute-audio", "--hide-scrollbars",
    "--disable-background-networking", "--disable-component-update", "--disable-extensions", "--disable-sync",
    "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank",
  ], { stdio: "ignore" });
  const portFile = join(profile, "DevToolsActivePort");
  for (let wait = 0; !(existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n")); wait += 1) {
    if (wait > 200) throw new Stop("Google Chrome did not start.");
    await sleep(50);
  }
  const [port, path] = readFileSync(portFile, "utf8").trim().split("\n");
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let lastId = 0;
  const waiting = new Map();
  const listeners = new Map();
  const send = (method, params = {}, sessionId = undefined) => new Promise((resolve, reject) => {
    lastId += 1;
    waiting.set(lastId, { resolve, reject, method });
    socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
  });
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const { resolve, reject, method } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(`${method}: ${message.error.message}`));
      else resolve(message.result);
    } else listeners.get(message.sessionId)?.(message.method, message.params);
  };
  socket.onclose = () => {
    for (const { reject } of waiting.values()) reject(new Stop("Google Chrome closed in the middle of the check."));
  };
  return {
    send,
    listen: (sessionId, listener) => listeners.set(sessionId, listener),
    async stop() {
      const gone = new Promise((resolve) => { chrome.once("exit", resolve); });
      if (chrome.kill()) await gone;
      rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    },
  };
}

/** Answers a tag's hit in place of the real tool. */
function answerHit(browser, sessionId, { requestId, request, resourceType }) {
  const image = resourceType === "Image";
  return browser.send("Fetch.fulfillRequest", {
    requestId,
    responseCode: 200,
    responseHeaders: [
      { name: "Access-Control-Allow-Origin", value: request.headers.Origin ?? "*" },
      { name: "Access-Control-Allow-Credentials", value: "true" },
      { name: "Access-Control-Allow-Headers", value: request.headers["Access-Control-Request-Headers"] ?? "content-type" },
      { name: "Content-Type", value: image ? "image/gif" : "application/json" },
    ],
    body: image ? "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" : btoa("{}"),
  }, sessionId).catch(() => {});
}

/** Answers the hits of a page, its frames and its workers, and passes every other event on. */
async function holdHits(browser, sessionId, onEvent = () => {}) {
  browser.listen(sessionId, (method, params) => {
    if (method === "Fetch.requestPaused") answerHit(browser, sessionId, params);
    else if (method === "Target.attachedToTarget") holdHits(browser, params.sessionId);
    else onEvent(method, params);
  });
  await Promise.allSettled([
    browser.send("Fetch.enable", { patterns: HITS }, sessionId),
    browser.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, sessionId),
    browser.send("Runtime.runIfWaitingForDebugger", {}, sessionId),
  ]);
}

/** Runs before the page's own code: keeps what the security header blocks. */
const WATCH_BLOCKS = `document.addEventListener("securitypolicyviolation", (event) => {
  const code = event.target?.nodeName === "SCRIPT" ? event.target.textContent : "";
  (window.__blocked ??= []).push({ rule: event.effectiveDirective, address: event.blockedURI, code: code.replace(/\\s+/g, " ").slice(0, 160) });
}, true);`;

/** Measured in the page once it has been scrolled through. */
const MEASURE = `(() => {
  const room = document.documentElement.clientWidth;
  const extra = document.documentElement.scrollWidth - room;
  const cut = (node) => { for (let up = node.parentElement; up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== "visible") return true; return false; };
  const wide = extra > 1 ? [...document.body.querySelectorAll("*")].find((node) => node.getBoundingClientRect().right > room + 1 && !cut(node)) : null;
  const headline = [...document.querySelectorAll("h1")].some((node) => node.innerText.trim() && node.getBoundingClientRect().height > 0);
  return {
    address: location.href, extra, headline,
    wide: wide ? wide.tagName.toLowerCase() + (wide.classList[0] ? "." + wide.classList[0] : "") : "",
    pictures: [...document.images].filter((image) => image.complete && !image.naturalWidth && image.currentSrc).map((image) => image.currentSrc),
    blocked: window.__blocked ?? [],
  };
})()`;

/** Opens each menu of the bar, which is small once the page has scrolled, and lists the links whose words do not fit. */
const MENUS = `(async () => {
  const tight = [];
  for (const button of document.querySelectorAll("header button[aria-controls]")) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel || !button.offsetWidth) continue;
    button.click();
    await new Promise((done) => setTimeout(done, 300));
    for (const link of panel.querySelectorAll("a")) if (link.scrollWidth > link.clientWidth + 1) tight.push(link.innerText.replace(/\\s+/g, " ").trim());
    button.click();
    await new Promise((done) => setTimeout(done, 300));
  }
  return tight;
})()`;

/** Tries to send to each address from inside the page. The security header decides; answerHit replies. */
const trySending = (tags) => `Promise.all(${JSON.stringify(tags.map(({ name, sends }) => ({ name, sends })))}.map(async ({ name, sends }) => {
  const picture = (address) => new Promise((done) => {
    const image = new Image();
    image.onload = () => done(true);
    image.onerror = () => done(false);
    image.src = address + "?verify-live-page";
  });
  const post = (address) => fetch(address + "?verify-live-page", { method: "POST", mode: "no-cors" }).then(() => true, () => false);
  const passed = await Promise.all([sends.fetch ? post(sends.fetch) : true, sends.image ? picture(sends.image) : true]);
  return { name, passed: passed.every(Boolean) };
}))`;

/** Opens one page on one screen, scrolls through it like a visitor and notes what went wrong. */
async function visit(browser, address, screen, contextId, agent) {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId: contextId });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);
  const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
  const result = { screen, problems: new Set(), loaded: [], shots: [], tags: null, address };
  let page = null;
  let markLoaded;
  const loaded = new Promise((resolve) => { markLoaded = resolve; });

  const addresses = new Map();
  await holdHits(browser, sessionId, (method, params) => {
    if (method === "Page.loadEventFired") markLoaded();
    else if (method === "Network.requestWillBeSent") addresses.set(params.requestId, params.request.url);
    else if (method === "Network.responseReceived") {
      const { url, status, headers } = params.response;
      if (params.type === "Document" && !page) page = { status, challenged: "x-vercel-mitigated" in headers };
      else if (status >= 400) result.problems.add(`${status} on ${url}`);
      else result.loaded.push(url);
    } else if (method === "Network.loadingFailed") {
      if (!params.canceled && !params.blockedReason) result.problems.add(`${params.errorText} on ${addresses.get(params.requestId)}`);
    } else if (method === "Runtime.exceptionThrown") {
      const { exception, text } = params.exceptionDetails;
      result.problems.add(`error: ${(exception?.description ?? text).split("\n")[0].slice(0, 200)}`);
    } else if (method === "Runtime.consoleAPICalled" && params.type === "error") {
      result.problems.add(`error: ${params.args.map((arg) => arg.value ?? arg.description ?? "").join(" ").split("\n")[0].slice(0, 200)}`);
    }
  });
  await Promise.all([
    send("Page.enable"), send("Network.enable"), send("Runtime.enable"),
    send("Page.addScriptToEvaluateOnNewDocument", { source: WATCH_BLOCKS }),
    send("Emulation.setDeviceMetricsOverride", { width: screen.width, height: screen.height, deviceScaleFactor: screen.scale, mobile: screen.mobile }),
    send("Emulation.setTouchEmulationEnabled", { enabled: screen.mobile }),
    send("Emulation.setFocusEmulationEnabled", { enabled: true }),
    ...(screen.mobile ? [send("Emulation.setUserAgentOverride", { userAgent: agent.replace(/\([^)]*\)/, "(Linux; Android 14; Pixel 8)").replace(" Safari/", " Mobile Safari/") })] : []),
  ]);
  const { errorText } = await send("Page.navigate", { url: address });
  if (errorText) throw new Stop(`${address} does not answer (${errorText}).`);
  const finished = await Promise.race([loaded.then(() => true), sleep(30_000, false, { ref: false })]);
  if (page?.challenged) throw new Stop("Vercel is challenging this network. Wait ten minutes before the next check, and do not retry in a loop.");
  if (page?.status === 401 || (await run("location.hostname")) === "vercel.com") throw new Stop("This preview asks for a Vercel sign-in. Check a local copy instead: npm run dev, then --site=http://localhost:3001.");
  if (page && page.status >= 400) result.problems.add(`the page answers ${page.status}`);
  if (!finished) result.problems.add("still loading after 30 seconds");
  await sleep(700);

  // A real wheel turn starts the tags (lib/analytics/tracker-gate.mjs). A first pass down the page then loads
  // the images and plays the animations that wait for the visitor. The pictures are taken on the second pass.
  await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: screen.width / 2, y: screen.height / 2, deltaX: 0, deltaY: 120 });
  const goTo = (stop) => run(`(() => { const top = ${Math.round(stop * screen.height * 0.88)}; scrollTo({ top, behavior: "instant" }); return top + innerHeight >= document.documentElement.scrollHeight; })()`);
  for (let stop = 0; stop < MAX_STOPS && !(await goTo(stop)); stop += 1) await sleep(150);
  await sleep(1200);
  let end = false;
  for (let stop = 0; stop < MAX_STOPS && !end; stop += 1) {
    end = await goTo(stop);
    await sleep(200);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 60 });
    result.shots.push(data);
  }
  if (!end) result.problems.add(`longer than ${MAX_STOPS} screens: the end was not checked`);
  const tight = screen.mobile ? [] : await run(MENUS);
  if (tight.length) result.problems.add(`words that do not fit in the menu: ${tight.join(", ")}`);

  // Where the visitor ended up, not where the link pointed: /signup leads to the app, which has its own tags.
  const live = PRODUCTION_SITE_HOSTS.includes(await run("location.hostname"));
  if (live) await sleep(2500);
  const measured = await run(MEASURE);
  result.address = measured.address;
  if (!measured.headline) result.problems.add("no visible headline");
  if (measured.extra > 1) result.problems.add(`content is ${measured.extra} px wider than the screen (${measured.wide || "unknown element"})`);
  for (const picture of measured.pictures) result.problems.add(`missing picture: ${picture}`);

  const blocked = measured.blocked.filter(({ address: where }) => !EXPECTED_BLOCKS.test(where));
  const tagOf = ({ address: where, code }) => TAGS.find(({ loads, sends, inline }) => (code && inline?.test(code)) || loads.test(where)
    || Object.values(sends).some((to) => where.startsWith(new URL(to).origin)));
  for (const block of blocked) {
    if (!live || !tagOf(block)) result.problems.add(`the security header blocks ${block.address}${block.code ? `: ${block.code.slice(0, 80)}` : ""} (${block.rule})`);
  }
  if (live) {
    // Read before the try, whose own hits would pass for the tag's.
    const started = TAGS.map((tag) => result.loaded.some((url) => tag.loads.test(url)));
    const sent = await run(trySending(TAGS));
    result.tags = TAGS.map((tag, index) => {
      if (blocked.some((block) => tagOf(block) === tag) || !sent.find(({ name }) => name === tag.name).passed) return "BLOCKED";
      return started[index] ? "ok" : "MISSING";
    });
  }
  // A page sends its last hits as it goes: leave it first, while they are still answered here.
  await send("Page.navigate", { url: "about:blank" });
  await sleep(300);
  await browser.send("Target.closeTarget", { targetId });
  return result;
}

/** One picture per page, with every stop on both screens, to look at the layout at a glance. */
async function drawSheet(browser, title, visits, file) {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);
  const html = visits.map(({ screen, shots }) => `<h1>${title}, ${screen.name}</h1><div>${shots.map((data) => `<img width="${screen.tile}" src="data:image/jpeg;base64,${data}">`).join("")}</div>`).join("");
  const { frameTree } = await send("Page.getFrameTree");
  const resize = (height) => send("Emulation.setDeviceMetricsOverride", { width: 1920, height, deviceScaleFactor: 1, mobile: false });
  await resize(100);
  await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<style>body{margin:20px;background:#fff}h1{font:600 22px system-ui;margin:16px 0 10px}div{display:flex;flex-wrap:wrap;gap:10px}img{outline:1px solid #bbb}</style>${html}` });
  const { result } = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: "Promise.all([...document.images].map((image) => image.decode())).then(() => document.documentElement.scrollHeight)" });
  await resize(result.value);
  const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  writeFileSync(file, Buffer.from(data, "base64"));
  await browser.send("Target.closeTarget", { targetId });
}

/** Gives up on work that takes too long, instead of waiting for ever. */
const within = (seconds, work, what) => Promise.race([work, sleep(seconds * 1000, null, { ref: false }).then(() => { throw new Stop(`${what} did not finish in ${seconds} seconds.`); })]);

const fileName = (path) => path.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "-") || "home";

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { site: { type: "string", default: `https://${PRODUCTION_SITE_HOSTS[0]}` }, out: { type: "string" } },
  });
  const started = Date.now();
  const paths = positionals.length ? positionals : MAIN_PAGES;
  const out = values.out ?? mkdtempSync(join(tmpdir(), "verify-live-page-"));
  mkdirSync(out, { recursive: true });
  const browser = await startChrome();
  try {
    const { userAgent } = await browser.send("Browser.getVersion");
    const contexts = await Promise.all(SCREENS.map(() => browser.send("Target.createBrowserContext")));
    const results = paths.map(() => []);
    const jobs = paths.flatMap((path, row) => SCREENS.map((screen, column) => async () => {
      results[row][column] = await within(90, visit(browser, new URL(path, values.site).href, screen, contexts[column].browserContextId, userAgent), `${path} on a ${screen.name}`);
    }));
    await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
    await Promise.all(paths.map((path, row) => drawSheet(browser, path, results[row], join(out, `${fileName(path)}.jpg`))));

    let wrong = 0;
    console.log(`${new URL(values.site).host}: ${paths.length} page${paths.length > 1 ? "s" : ""}, on a computer and on a phone (${Math.round((Date.now() - started) / 1000)} s)\n`);
    paths.forEach((path, row) => {
      const [computer, phone] = results[row].map(({ problems }) => problems);
      const both = [...computer].filter((problem) => phone.has(problem));
      const lines = [
        ...both.map((problem) => `both: ${problem}`),
        ...[...computer].filter((problem) => !phone.has(problem)).map((problem) => `computer: ${problem}`),
        ...[...phone].filter((problem) => !computer.has(problem)).map((problem) => `phone: ${problem}`),
      ];
      wrong += lines.length;
      const asked = new URL(path, values.site);
      const end = new URL(results[row][0].address);
      const moved = end.host === asked.host && end.pathname === asked.pathname ? "" : ` (leads to ${end.host === asked.host ? "" : end.host}${end.pathname})`;
      console.log(`${lines.length ? "WRONG" : "ok   "} ${path}${moved}${lines.map((line) => `\n        ${line}`).join("")}`);
    });
    const tracked = paths.flatMap((path, row) => results[row].filter(({ tags }) => tags).map(({ tags }) => ({ path, tags })));
    if (tracked.length) {
      console.log("\nTracking");
      TAGS.forEach(({ name }, index) => {
        const failed = tracked.filter(({ tags }) => tags[index] !== "ok");
        const states = [...new Set(failed.map(({ tags }) => tags[index]))];
        const bad = [...new Set(failed.map(({ path }) => path))];
        const where = bad.length === new Set(tracked.map(({ path }) => path)).size ? "on every page checked" : `on ${bad.join(", ")}`;
        if (bad.length) wrong += 1;
        console.log(bad.length ? `WRONG ${name}: ${states.join(" and ")} ${where}` : `ok    ${name}`);
      });
    } else console.log("\nTracking is not checked here: the tags only run on pancake.ai.");
    console.log(`\nPictures to look at: ${out}`);
    process.exitCode = wrong ? 1 : 0;
  } finally {
    await browser.stop();
  }
}

main().catch((error) => {
  console.error(error instanceof Stop ? `The check stopped: ${error.message}` : error);
  process.exit(2);
});
