#!/usr/bin/env node
/**
 * Homepage lint (site audit 2.7, 2026-10-07) — the /for copy rules over the homepage's own
 * copy and the Claude guide. The /for pages fail the build on a banned claim
 * (lib/verticals/validate.ts); the homepage sections were checked by nothing, which is how
 * "ready to buy" shipped there. Runs before every build (package.json "prebuild").
 *
 *   node scripts/homepage-lint.mjs              # the files below
 *   node scripts/homepage-lint.mjs a.tsx b.ts   # any other files
 *   node scripts/homepage-lint.mjs --dump       # print every string it reads
 *
 * What it reads: every string the files can render, taken from the TypeScript syntax tree
 * (string and template literals, JSX text, copy-bearing JSX attributes such as alt and
 * aria-label). Comments, imports, types, comparisons (`x === "agents"`), class names, ids and
 * other code-like strings (no space, with - _ . / # : and the like) are skipped, so a code
 * identifier never trips a rule.
 *
 * Rules (any hit fails):
 *   - CAMPAIGN, PLATFORM and SEQUENCE from validate.ts: "Play" / "sequence", never "campaign";
 *     the network is never named; no visit / like / invite / "nice to connect" steps.
 *   - BANNED from validate.ts, minus five /for-only rules that this copy legitimately crosses,
 *     each replaced by a narrower one (OFF_FOR below): "agents" (the homepage and the guide speak
 *     to AI agents by design), "email" and "phone" (the morning email digest, Claude on your
 *     phone and a lead's phone number are real; email outreach and calls are not), "rates"
 *     (each Play shows its reply rate; a rate CLAIM is still banned), "guarantee / instant" (a
 *     setup time is fine; guarantees, "instant" and leads "in minutes" are not). "GitHub
 *     Copilot" names a client.
 *   - ORIGAMI_TAGLINE from validate.ts (never echo "not a stale database").
 *   - OLD_OFFER (lib/old-offer.mjs): the credit plan is not the offer any more, the price is a
 *     monthly quote (lib/offer.ts, 2026-12-15). Also read in the agent-facing files, and on
 *     Pancake's side of the comparison pages (its cells, and the sentences that name it). The
 *     Claude guide is exempt: its campaign code is for the self-serve plan.
 *   - EXTRA: the old domain, "AI GTM team" as what Pancake is, and the retired TAGLINE
 *     "Your agent decides, Pancake runs it" (also read in the agent-facing files).
 *   - BENTO KPI: every KPI card of lp-bento-data.ts, as "value label", must be on BENTO_KPI_ALLOW,
 *     a sourced allow-list of customer-stated figures (default run only).
 * A sentence that opens on a negation ("It doesn't …", "No …") may name a boundary (email
 * outreach, calls, a CRM sync, website visitors), as in a "What doesn't Pancake do?" answer.
 */
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { OLD_OFFER } from "../lib/old-offer.mjs";
import { RETIRED_STORY } from "../lib/retired-pages.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const req = createRequire(join(ROOT, "package.json"));
const ts = req("typescript");
const jiti = req("jiti")(join(ROOT, "index.js"), { alias: { "@": ROOT }, interopDefault: true, cache: false });
const { BANNED, CAMPAIGN, ORIGAMI_TAGLINE, PLATFORM, SEQUENCE } = jiti("./lib/verticals/validate.ts");

/** The homepage sections' copy (the demo tour is lib/verticals/home-demo.ts, checked at the end with
 *  validate.ts's own rules) and the Claude guide's copy. */
const FILES = [
  // the offer's words and the page that carries them (2026-12-15)
  "lib/offer.ts",
  "app/pricing/page.tsx",
  "components/sections/landing-v3/LpSteps.tsx",
  "components/sections/landing-v3/lp-step-data.ts",
  "components/sections/landing-v3/LpBanner.tsx",
  "components/sections/landing-v3/LpInfra.tsx",
  // the infra-first page (2026-10-21)
  "components/sections/landing-v3/LpSetupLine.tsx",
  "components/sections/landing-v3/LpHero.tsx",
  "components/sections/landing-v3/LpHeroInstall.tsx",
  "components/sections/landing-v3/LpCta.tsx",
  "components/sections/landing-v3/LpPricing.tsx",
  "components/sections/guide-claude/guide-copy.ts",
  // the pages about one AI assistant, with the blocks they share with Build vs. buy (2026-12-21)
  "components/sections/guide-claude/connect-copy.ts",
  "components/sections/guide-claude/guide-prompts.ts",
  "components/sections/compare/one-warehouse.ts",
  "components/sections/warehouse/Rows.tsx",
  // site chrome (2026-10-07): the nav menus and the /compare hub. Not yet
  // LpFooter.tsx (the platform label, D23) or compare-data.ts ("email campaign", in Instantly's
  // line); both are read line by line for the retired stories, below.
  "components/sections/landing-v3/LpNav.tsx",
  "components/sections/compare/compare-copy.ts",
  // V2 Figma replication (2026-10-09): every new homepage copy file (the list must never point
  // at a missing file: readFileSync would throw). The feature cards' LpFeatures.tsx left with
  // the cards (2026-10-11).
  // demo window (demo-scroll), off the homepage since 2026-11-03 (the demo film took its slot)
  "components/sections/landing-v3/LpDemo.tsx",
  "components/sections/landing-v3/lp-demo-data.ts",
  // the demo film under the hero (2026-11-03)
  "components/sections/landing-v3/LpVideo.tsx",
  "components/sections/landing-v3/lp-video-data.ts",
  // customers band + steps (logos-steps)
  "components/sections/landing-v3/LpMarquee.tsx",
  "components/sections/landing-v3/lp-steps-content.ts",
  "components/sections/landing-v3/LpStepMocks.tsx", // the step mocks' markup: stops a string written straight into it
  // deep-dive carousel shell (blue-band) and its four stories (2026-10-28), with their kit
  "components/sections/landing-v3/LpDive.tsx",
  "components/sections/landing-v3/lp-dive-data.ts",
  "components/sections/landing-v3/LpStoryKit.tsx",
  "components/sections/landing-v3/LpStoryContext.tsx",
  "components/sections/landing-v3/lp-story-context-data.ts",
  "components/sections/landing-v3/LpStorySignals.tsx",
  "components/sections/landing-v3/lp-story-signals-data.ts",
  "components/sections/landing-v3/LpStoryLineage.tsx",
  "components/sections/landing-v3/lp-story-lineage-data.ts",
  "components/sections/landing-v3/LpStoryMcp.tsx",
  "components/sections/landing-v3/lp-story-mcp-data.ts",
  "components/sections/landing-v3/lp-story-ping-data.ts",
  // testimonials / KPI bento (bento); its placeholder module stays out on purpose
  "components/sections/landing-v3/LpBento.tsx",
  "components/sections/landing-v3/lp-bento-data.ts",
  // the vision homepage (2026-11-09)
  "components/sections/landing-v3/LpVision.tsx",
  "components/sections/landing-v3/lp-vision-data.ts",
  "components/sections/landing-v3/LpVisionCurtain.tsx",
  "components/sections/landing-v3/LpStoryProblems.tsx",
  "components/sections/landing-v3/lp-story-problems-data.ts",
  "components/sections/landing-v3/LpVisionDb.tsx",
  "components/sections/landing-v3/lp-vision-tables.ts",
  // the toy pictures of the 1-2-3 and of the four features (2026-11-12)
  "components/sections/landing-v3/lp-toy-data.ts",
  "components/sections/landing-v3/LpToySteps.tsx",
  "components/sections/landing-v3/LpToyStories.tsx",
  // the warehouse homepage and the use case pages (2026-12-16)
  "components/sections/warehouse/Base.tsx",
  "components/sections/warehouse/Case.tsx",
  "components/sections/warehouse/Source.tsx",
  "components/sections/warehouse/UseCases.tsx",
  "components/sections/warehouse/Why.tsx",
  "components/sections/warehouse/data.ts",
  "components/sections/warehouse/use-cases.ts",
  "components/sections/warehouse/why/Pictures.tsx",
  "components/sections/warehouse/use-cases/Board.tsx",
  "components/sections/warehouse/use-cases/Drawings.tsx",
  "components/sections/warehouse/use-cases/Answer.tsx",
  "components/sections/warehouse/use-cases/Chat.tsx",
  "components/sections/warehouse/use-cases/House.tsx",
  "components/sections/warehouse/use-cases/asks.ts",
  "components/sections/warehouse/use-cases/Tiles.tsx",
  "components/sections/warehouse/use-cases/UseCasePage.tsx",
  "components/sections/warehouse/use-cases/data.ts",
  "app/use-cases/page.tsx",
  "app/use-cases/[slug]/page.tsx",
  // the product page (2026-12-23)
  "app/product/page.tsx",
  "components/sections/warehouse/product/ProductPage.tsx",
  "components/sections/warehouse/product/Tour.tsx",
  "components/sections/warehouse/product/words.ts",
  "components/sections/landing-v3/LpNavUseCases.tsx",
  "components/sections/landing-v3/LpNavMenu.tsx",
  // the kitchen under the clouds (2026-11-12)
  "components/sections/landing-v3/LpKitchen.tsx",
  "components/sections/landing-v3/kitchen/words.js",
  // the words and the customer cards the comparison pages share (the paid search pages left on 2026-12-21)
  "components/sections/search-landing/search-landing-copy.ts",
  "components/sections/search-landing/SlProof.tsx",
  // the comparison pages' template, on the search pages' layout since 2026-11-16
  "components/sections/comparison/GtmComparisonPage.tsx",
];

/* ── rules ─────────────────────────────────────────────────────────────────── */

/** BANNED labels that do not apply off the /for pages, each with its narrower replacement. */
const OFF_FOR = {
  "agents wording": null,
  email: [/\bcold e-?mails?\b|\be-?mail (outreach|sequences?|campaigns?|cadences?)\b|\b(send|sends|sending|write|writes) (an? |cold )?e-?mails?\b|\boutreach (by|over|via) e-?mail\b/i, "email outreach"],
  // phone numbers left this rule on 2026-11-03 (Find phone, pancake-cmo PAN-2280); calls stay out
  phone: [/\bdial(er|ing)\b|\bcold call(s|ing)?\b|\b(make|makes|making) calls\b/i, "calls"],
  rates: [/\d+(\.\d+)? ?(%|x|×)[^.]{0,30}\b(response|reply|open) rates?\b|\b(response|reply|open) rates?\b[^.]{0,30}\d+(\.\d+)? ?(%|x|×)|\b(higher|better|boosts?|boosted|doubles?|triples?|increases?|lifts?) (your )?(response|reply|open) rates?\b|(^|\s)\+\d+(\.\d+)? ?%/i, "rate claim"],
  "guarantee / instant": [/\bguarantee(d|s)?\b|\binstant(ly)?\b|\b(leads?|results?|customers?|meetings?|replies)\b[^.]{0,40}\bin (a few |2 |two )?minutes\b/i, "guarantee / instant"],
};
/** Text a rule may not read (names of other products). */
const ALLOW = [
  [/\bco-?pilots?\b/i, /\bGitHub Copilot\b/g],
  // (the f4 "+56% reply rate" alt allowance went with the feature cards, 2026-10-11; the
  // "Pancake learns" story that followed needed none and was removed 2026-10-28)
  // the founder's own figures. "50+ data providers" (2026-11-12, on every page; it was "30+"
  // from 2026-10-13, his "Mets 30+ data provider sur pancake.ai"): the homepage's step 02, the
  // signals story's label and ALT (lp-story-signals-data.ts), the dive's signals line
  // (lp-dive-data.ts) and the steps (lp-step-data.ts, lp-steps-content.ts). "130+ tools" (2026-11-12; it was "about 100"): the first feature and
  // the dive's agent line. Any other "N+" still fails, the old "30+" included.
  // and the customer count over the logos (2026-11-12, "Trusted by 390+ companies")
  [BANNED.find(([, label]) => label === "job-count threshold")[0], /\b50\+ data providers\b|\b130\+ tools\b|\b390\+ companies\b/g],
  // the Codex plugin's install id in /codex's commands (2026-10-17): "pancake@pancake" is a
  // marketplace qualifier, not an "@Pancake" mention in Slack
  [BANNED.find(([, label]) => label === "Slack chat")[0], /\bpancake@pancake\b/g],
  // the billing block's column heading (lib/offer.ts SELF_SERVE)
  [OLD_OFFER, /^Per workspace \/ month$/g],
  // the use case pages (2026-12-16): an invite there is a user bringing teammates into the
  // customer's product (a usage figure), or the customer's own ambassador program or workshop,
  // never a step of a sequence; "Job changes" is the name of a source on the Market layer; and
  // three example accounts are hiring (a fact on each, not a threshold to search with)
  [SEQUENCE, /\binvited \d+ (teammates|people)\b|\bteammates invited\b|^\d+ invited$|\b\d+ invites\b|^Invites$|\binvites? (them )?to (the|your) (ambassador )?program\b|\bbecomes a power user, and your agent invites them\b|^Invite the COO to the workshop$/gi],
  [BANNED.find(([, label]) => label === "fundraising/job-change/news signal")[0], /^Job changes$/g],
  // what the market data is made of, in a list (the product page, as in public/llms.txt)
  [BANNED.find(([, label]) => label === "fundraising/job-change/news signal")[0], /\bjob posts, funding, job changes and company news\b/gi],
  [BANNED.find(([, label]) => label === "job-count threshold")[0], /\bhiring (4 reps|12 reps|12 people in IT)\b/gi],
  // the jobs of the use case pages (2026-12-23): a campaign there is the customer's own, that their agent schedules
  // in lemlist from what the warehouse knows, and not a feature of the app, where the word is Sequence
  [CAMPAIGN, /\bschedule (a campaign|campaigns that get replies)\b/gi],
];
/** Rules a negated sentence may cross (the product's boundaries, said as boundaries). */
const NEGATABLE = new Set(["email outreach", "calls", "CRM sync", "website visitors", "local/consumer leads"]);
const NEGATION = /^(No\b|Not\b|Never\b|There[’']?s no\b|There is no\b|Pancake doesn[’']?t\b|It doesn[’']?t\b|Pancake never\b|No emails\b)/;

/* Founder 2026-11-02: the "Your agent decides, Pancake runs it" tagline says nothing. Say what
 * the customer asks and what Pancake does instead. Read in the copy here and, line by line, in
 * the agent-facing files below (public/llms.txt carried it). */
const TAGLINE = /\byour agent decides[.,;:]?\s*pancake runs it\b/i;
const OLD_OFFER_LABEL = "the old credit plan: the price is a monthly quote (lib/offer.ts)";
const RULES = [
  [CAMPAIGN, "campaign: say Play or sequence"],
  [PLATFORM, "names the platform"],
  [SEQUENCE, "platform step"],
  ...BANNED.flatMap(([re, label]) => (label in OFF_FOR ? (OFF_FOR[label] ? [OFF_FOR[label]] : []) : [[re, label]])),
  [ORIGAMI_TAGLINE, "echoes Origami’s “not a stale database” tagline"],
  [/getpancake\.ai/i, "old domain (pancake.ai only)"],
  [/\bAI GTM (team|co-?pilot)s?\b|\bGTM team (that|you hire|of agents)\b/i, "GTM team as what Pancake is"],
  [TAGLINE, "retired tagline: say what the customer asks and what Pancake does"],
  [OLD_OFFER, OLD_OFFER_LABEL],
];
/** Files that name the self-serve plan on purpose (see lib/old-offer.mjs). */
const OLD_OFFER_EXEMPT = new Set(["components/sections/guide-claude/guide-copy.ts"]);

/* ── strings from the syntax tree ──────────────────────────────────────────── */

/** JSX attributes and object keys whose values are code, never copy. */
const CODE_KEYS = new Set([
  "className", "class", "id", "key", "href", "src", "srcSet", "type", "role", "rel", "target", "sizes", "htmlFor",
  "viewBox", "d", "fill", "stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin", "xmlns", "loading", "decoding",
  "fetchPriority", "width", "height", "as", "variant", "tone", "kind", "ico", "icon", "logo", "ctaId", "blockId",
  "slug", "path", "url", "ease", "selector", "cue", "preserveAspectRatio", "transform", "mask", "clipPath",
]);
/** data-* attributes that CSS shows as text (content: attr(...)); the other data-* are code. */
const COPY_DATA = new Set(["data-label", "data-step", "data-long", "data-short", "data-fold", "data-text", "data-title"]);
const codeLike = (s) => !/\s/.test(s) && /[-_./#:@[\]=()%+<>{}]/.test(s);

function nameOf(node) {
  if (!node) return "";
  if (ts.isIdentifier(node) || ts.isStringLiteral(node) || ts.isPrivateIdentifier?.(node)) return node.text;
  if (ts.isJsxNamespacedName?.(node)) return `${node.namespace.text}:${node.name.text}`;
  return node.getText?.() ?? "";
}

function skipByContext(node) {
  const p = node.parent;
  if (!p) return false;
  if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p)) return true;
  if (ts.isLiteralTypeNode(p)) return true;
  if (ts.isPropertyAssignment(p) && p.name === node) return true; // a quoted key
  if (ts.isPropertyAssignment(p) && CODE_KEYS.has(nameOf(p.name))) return true;
  if (ts.isElementAccessExpression(p)) return true;
  if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(p.operatorToken.kind)) return true;
  if (ts.isCaseClause(p)) return true;
  if (ts.isJsxAttribute(p) || (ts.isJsxExpression(p) && p.parent && ts.isJsxAttribute(p.parent))) {
    const attr = ts.isJsxAttribute(p) ? p : p.parent;
    const name = nameOf(attr.name);
    if (CODE_KEYS.has(name)) return true;
    if (name.startsWith("data-") && !COPY_DATA.has(name)) return true;
    if (name.startsWith("aria-") && name !== "aria-label" && name !== "aria-description" && name !== "aria-roledescription") return true;
  }
  return false;
}

function stringsOf(file) {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  const push = (node, s) => {
    const str = s.replace(/\s+/g, " ").trim();
    if (!str || codeLike(str)) return;
    out.push({ line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, text: str });
  };
  const walk = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (!skipByContext(node)) push(node, node.text);
    } else if (ts.isTemplateExpression(node)) {
      if (!skipByContext(node)) push(node, node.head.text + node.templateSpans.map((s) => `{x}${s.literal.text}`).join(""));
      node.templateSpans.forEach((s) => walk(s.expression));
      return;
    } else if (ts.isJsxText(node)) {
      push(node, node.text);
    }
    ts.forEachChild(node, walk);
  };
  walk(sf);
  return out;
}

/* ── run ───────────────────────────────────────────────────────────────────── */

const args = process.argv.slice(2);
const dump = args.includes("--dump");
const named = args.filter((a) => !a.startsWith("--"));
const files = named.length ? named.map((f) => resolve(f)) : FILES.map((f) => join(ROOT, f));
const hits = [];
let count = 0;
for (const file of files) {
  for (const { line, text } of stringsOf(file)) {
    count++;
    if (dump) console.log(`${relative(ROOT, file)}:${line}  ${text}`);
    for (const [re, label] of RULES) {
      if (re === OLD_OFFER && OLD_OFFER_EXEMPT.has(relative(ROOT, file))) continue;
      let probe = text;
      for (const [rule, allow] of ALLOW) if (String(rule) === String(re)) probe = probe.replace(allow, "");
      if (!re.test(probe)) continue;
      if (NEGATABLE.has(label)) {
        const bad = probe.split(/(?<=[.!?])\s+/).some((s) => re.test(s) && !NEGATION.test(s.trim()));
        if (!bad) continue;
      }
      hits.push(`${relative(ROOT, file)}:${line}  ${label} ("${probe.match(re)?.[0]}"): "${text.slice(0, 160)}"`);
    }
  }
}
/* Founder 2026-10-09: a fixed frequency ("every night", "nightly") is never said of Pancake.
 * BANNED carries the rule for the files above; these other files that describe Pancake (the
 * compare pages, the homepage's structured data, the /for FAQs, the pricing copy and
 * the agent-facing text files) are read line by line, comments included, since agents read
 * them as facts. */
const FREQUENCY = /\bevery ?night\b|\beach night\b|\bnightly\b|\b(?:leads?|pipeline|buyers?|contacts?)\b[^.!?\n]{0,70}\b(?:every|each) (?:morning|day)\b|\b(?:every|each) (?:morning|day)\b[^.!?\n]{0,70}\b(?:leads?|Pancake|buyers?)\b|\bleads? (?:land|arrive)s? daily\b|\bdaily leads\b|\bmorning(?:’|')?s? leads\b|\bleads? (?:land|arrive)s? by \d|\bwake up to\b[^.!?\n]{0,30}\bleads?\b/i;
const FREQUENCY_FILES = named.length ? [] : [
  ...readdirSync(join(ROOT, "app")).filter((d) => d.endsWith("-vs-pancake")).map((d) => `app/${d}/page.tsx`),
  "app/page.tsx", "lib/copy.ts",
  "components/sections/verticals/vx-copy.ts", "public/llms.txt", "public/pricing.md",
];
for (const f of FREQUENCY_FILES) {
  readFileSync(join(ROOT, f), "utf8").split("\n").forEach((text, i) => {
    if (FREQUENCY.test(text)) hits.push(`${f}:${i + 1}  fixed frequency ("${text.match(FREQUENCY)[0]}"): "${text.trim().slice(0, 160)}"`);
    if (TAGLINE.test(text)) hits.push(`${f}:${i + 1}  retired tagline ("${text.match(TAGLINE)[0]}"): "${text.trim().slice(0, 160)}"`);
  });
}
/* 2026-12-16: the stories the site left (lib/retired-pages.mjs: the AI cofounder, the AI employee, the
 * autonomous company, the AI SDR). BANNED carries the rule for the copy above; these are the other
 * files a visitor, Google or an assistant reads. */
const STORY_FILES = named.length ? [] : [
  ...FREQUENCY_FILES,
  "app/agents/page.tsx", "app/careers/page.tsx", "app/demo/page.tsx", "app/layout.tsx", "components/sections/compare/compare-data.ts",
  "components/sections/demo/demo-copy.ts", "components/sections/landing-v3/LpFooter.tsx", "lib/blog-meta.ts", "lib/social-meta.ts",
  "public/install.md", "public/onboarding.md",
];
for (const f of STORY_FILES) {
  readFileSync(join(ROOT, f), "utf8").split("\n").forEach((text, i) => {
    if (RETIRED_STORY.test(text)) hits.push(`${f}:${i + 1}  retired story ("${text.match(RETIRED_STORY)[0]}"): "${text.trim().slice(0, 160)}"`);
  });
}
/* 2026-12-15: the offer is a monthly quote. The comparison pages quote other products' prices, so
 * only Pancake's side is read: the strings under a `pancake:` key and the sentences that name it.
 * The agent-facing text files are read line by line. */
const COMPARISON_PAGES = readdirSync(join(ROOT, "app")).filter((d) => d.endsWith("-vs-pancake")).map((d) => `app/${d}/page.tsx`);
if (!named.length) {
  for (const f of COMPARISON_PAGES) {
    const sf = ts.createSourceFile(f, readFileSync(join(ROOT, f), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    const walk = (node, ours) => {
      const side = ours || (ts.isPropertyAssignment(node) && nameOf(node.name) === "pancake");
      const text = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
        ? node.text
        : ts.isTemplateExpression(node) ? node.head.text + node.templateSpans.map((s) => `{x}${s.literal.text}`).join("") : "";
      if (text) {
        const said = side ? [text] : text.split(/(?<=[.!?])\s+/).filter((s) => /\bPancake\b/.test(s));
        for (const s of said) if (OLD_OFFER.test(s)) hits.push(`${f}:${lineOf(node)}  ${OLD_OFFER_LABEL} ("${s.match(OLD_OFFER)[0]}"): "${s.slice(0, 160)}"`);
      }
      ts.forEachChild(node, (child) => walk(child, side));
    };
    walk(sf, false);
  }
  for (const f of ["public/llms.txt", "public/pricing.md", "public/install.md", "public/guides/claude.md"]) {
    readFileSync(join(ROOT, f), "utf8").split("\n").forEach((text, i) => {
      // an article's line quotes its own title and description: blog-lint reads those
      if (/\]\(https:\/\/pancake\.ai\/blog\//.test(text)) return;
      if (OLD_OFFER.test(text)) hits.push(`${f}:${i + 1}  ${OLD_OFFER_LABEL} ("${text.match(OLD_OFFER)[0]}"): "${text.trim().slice(0, 160)}"`);
    });
  }
}
/* Bento KPI cards (V2 4911:762, decisions §9): customer-stated figures. A figure such as "30%" is
 * code-like to the string reader above and its label sits in another string, so no rule ever sees
 * the pair. They are checked here instead: every KPI card of lp-bento-data.ts, as "value label",
 * must be on this list, each with its source. Anything else fails until a human adds it here.
 * These are the customers' own results, attributed by their logo, never a claim about what Pancake
 * delivers: the "rate claim" and "job-count threshold" (\d+\+) rules still apply everywhere else.
 * Sources: artifacts/landing-v2-figma/specs/updates/_bento-real-testimonials.md (founder 2026-10-11),
 * which also holds the message's wording and link: this repository is public, so neither is here. */
const BENTO_KPI_ALLOW = new Map([
  // Praxis: how high Diana Khramina's reply rates go, agreed with her on 2026-12-18. On camera (Praxis
  // individual cut) she gives the one of most of them: "my reply rate is above 10% on most of
  // campaigns I'm running".
  ["Up to 30% reply rate", "Praxis, Diana Khramina"],
  // Praxis: a message of 2026-09-18, and the next sentence of the same film: "So it helped me to book at
  // least 10 meetings per week".
  ["10+ meetings booked a week", "Praxis, Diana Khramina"],
  // Kinro: Pierre-Alexandre Kamienny on camera, "Pancake helped me book 15 meetings last week"
  // (merged compilation 61.68–63.72 s). One week, as he says it.
  ["15 meetings booked in a week", "Kinro, Pierre-Alexandre Kamienny"],
  // Vector Legal: its Head of GTM's written statement, relayed by the founder on 2026-10-13
  // (pipeline in 7 days from outreach on high-intent signals). Without its dollar amount since
  // 2026-10-17 (founder: no money in this testimonial). No other record in this repository.
  ["7 days to real pipeline", "Vector Legal, relayed by the founder"],
]);
if (!named.length) {
  const { bentoKpiClaims } = jiti("./components/sections/landing-v3/lp-bento-data.ts");
  for (const claim of bentoKpiClaims()) {
    count++;
    if (dump) console.log(`components/sections/landing-v3/lp-bento-data.ts  (KPI pair)  ${claim}`);
    if (!BENTO_KPI_ALLOW.has(claim)) {
      hits.push(`components/sections/landing-v3/lp-bento-data.ts  bento KPI not on the allow-list ("${claim}"): add it to BENTO_KPI_ALLOW with its source`);
    }
  }
}
/* The demo window's story (lib/verticals/home-demo.ts, LpDemo.tsx): the checks it had at build time
 * while the /for pages loaded it with their configs, until they left the site (2026-12-21). */
if (!named.length) {
  const { validateVerticals } = jiti("./lib/verticals/validate.ts");
  const { HOME_DEMO } = jiti("./lib/verticals/home-demo.ts");
  for (const issue of validateVerticals([], { homepage: HOME_DEMO })) {
    count++;
    if (issue.level === "error") hits.push(`lib/verticals/home-demo.ts  ${issue.msg}`);
  }
}
for (const h of hits) console.log(`ERROR  ${h}`);
console.log(`homepage-lint: ${files.length} file(s), ${count} string(s), ${hits.length} error(s)`);
process.exit(hits.length ? 1 : 0);
