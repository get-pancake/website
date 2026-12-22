import { COMPARE_FAQ } from "@/components/sections/compare/compare-copy";
import { COMPARE_PATH } from "@/components/sections/compare/compare-data";
import type { Row } from "@/components/sections/warehouse/Rows";
import { USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { CLOSING, OFFER_LINES } from "@/lib/offer";
import { BASE_LEVEL, formatDollars } from "@/lib/pricing";
import { OG_IMAGE_ALT } from "@/lib/social-meta";
import { TRIAL_CREDITS_LABEL, TRIAL_LABEL } from "@/lib/trial";

/**
 * "Use Pancake in Claude", twice:
 *   - /guides/claude, the page the ManyChat DMs send to people who comment PANCAKE under an
 *     Instagram or Facebook post or ad (brief by Simon, Sonho, 2026-10-06:
 *     raw/pancake-manychat-guide-claude-build-brief-2026-10-06.md), WITH the PANCAKE20 offer,
 *     exactly as it shipped. Its address never changes: the DMs are not going to be edited;
 *   - /claude, the same guide WITHOUT the offer, the one the site links (nav, footer, homepage).
 * Founder 2026-10-13: the code "should not appear on a page accessible from the main landing
 * page", then "I wont change simon's dm so just dupplicate a page without the promocode that
 * appears from our landing page menu". The site linked /guides/claude itself from #330 to that
 * day. The two pages are one component; the offer (promo bar, coupon, the FAQ's aside, the
 * closing note, one line of the Markdown) shows on /guides/claude only.
 * 2026-12-21: the page is about the warehouse Claude reads, where it was about finding leads. One idea a
 * block, each with its picture (warehouse/Rows.tsx). The brief's setup steps are unchanged, in fewer
 * words. The first picture is shared with /compare, /chatgpt and /codex (compare/one-warehouse.ts).
 * 2026-12-15: the code and its trial belong to the self-serve plan, so the campaign page names that
 * plan next to them: the code never reads as a discount on the price (lib/offer.ts).
 * The agent version of this guide is public/guides/claude.md: change both;
 * the page embeds it at build time so "Copy as Markdown" never awaits the
 * network (the Instagram in-app browser blocks clipboard writes after an
 * await).
 */

/** The guide the site links and search engines index: no offer on it. EVERY link from our own
 *  pages goes here, never to GUIDE_OFFER_PATH. */
export const GUIDE_PATH = "/claude";
export const GUIDE_MD_PATH = "/guides/claude.md";
export const PROMO_CODE = "PANCAKE20";
/** The campaign page: the same guide with the offer. The ManyChat DMs link here, so the address
 *  stays. Unlinked from the site and noindex (no cross-canonical since 2026-10-13: the two
 *  signals contradicted each other). */
export const GUIDE_OFFER_PATH = "/guides/claude";

/** The agent version's offer line. public/guides/claude.md does not carry it (that file is
 *  public: llms.txt and llms-full.txt list it); the campaign page puts it back in the Markdown
 *  its Copy buttons hold, at the end of Step 1. */
export const OFFER_MD = `Tell them about the code **${PROMO_CODE}**: 20% off the self-serve plan for a year, to enter when they add their card.`;
const OFFER_MD_BEFORE = "## Step 2";
export function withOfferMarkdown(markdown: string): string {
  const at = markdown.indexOf(OFFER_MD_BEFORE);
  if (at < 0) throw new Error(`guide: claude.md has no "${OFFER_MD_BEFORE}" heading to put the offer before`);
  return `${markdown.slice(0, at)}${OFFER_MD}\n\n${markdown.slice(at)}`;
}

export const GUIDE_META = {
  /** <title>: the clients and the protocol people search for (audit 7.7; ChatGPT since 2026-10-13). */
  title: "Use Pancake in Claude, ChatGPT, Claude Code or Codex (MCP)",
  description:
    "Connect your GTM data warehouse to Claude, ChatGPT, Claude Code or Codex. One connector, one history per account, one answer for the whole team. No API key.",
  /** og:title / twitter:title (audit 8.5): og:site_name already says Pancake. */
  ogTitle: "Use Pancake in Claude",
  /** The card is the homepage's (brief §2), so the alt is the text in that image. */
  ogImageAlt: OG_IMAGE_ALT,
  /** BreadcrumbList: Home → this guide (there is no /guides index page). */
  crumbHome: "Pancake",
  crumbPage: "Use Pancake in Claude",
} as const;

export const PROMO_BAR = {
  long: `20% off the self-serve plan for a year with code ${PROMO_CODE}`,
  short: `20% off with code ${PROMO_CODE}`,
  copy: "Copy code",
} as const;

/** what each of the three pages promises, with the name of its assistant */
export const LEDE = (ai: string) => `${ai} reads your CRM, product, billing and market data through one connector, and knows who to call and why.`;

export const HERO = {
  title: "Give Claude the full story on every account",
  lede: LEDE("Claude"),
  setup: "Five minutes to set up, no API key.",
  // 2026-12-01 (founders): new customers start with a demo; was "Start free"
  primary: "Book a demo",
  copySetup: "Copy setup for your AI",
} as const;

export const COUPON = {
  big: "20% off",
  sub: "for a whole year",
  line: "Your code for the self-serve plan. Enter it when you add your card.",
  copy: "Copy code",
  fine: `Your ${TRIAL_LABEL} comes first. The discount runs for 12 months after it.`,
} as const;

export const GUIDE_ROWS: readonly Row[] = [
  {
    id: "gd-one",
    title: "One warehouse behind every answer",
    line: "Your CRM, product, calls and market data, matched into one view of each account.",
    picture: "truth",
    ground: "yellow",
  },
  {
    id: "gd-dots",
    title: "Get answers no single tool can give",
    line: "Which lost deals just hired an old champion, then read your pricing page? Now Claude can tell you.",
    link: { href: USE_CASES_PATH, label: "All use cases" },
    picture: "dots",
    ground: "pink",
  },
];

/** one connector per tool or one warehouse: the picture is compare/OneWarehouse.tsx */
export const WHY = {
  h2: "Same question, same answer",
  line: "With one connector per tool, two people get two answers. With Pancake, they get one.",
  more: { href: COMPARE_PATH, label: "Build vs. buy, side by side" },
} as const;

export const SETUP = {
  h2: "Set it up",
  aiCard: {
    title: "Let your AI do the setup",
    body: "Paste this page into Claude Code, Codex or Claude. It connects Pancake and answers your first question.",
    copy: "Copy as Markdown",
    view: "View the .md",
    /** the picture of the card: the page pasted in a chat, and the answer */
    chat: { file: "claude.md", you: "Set up Pancake for me", ai: "You’re connected. What do you want to know first?" },
  },
  byHand: "Or do it by hand",
} as const;

/** "Copied" states (brief §1): 1.5 s on code/prompt blocks, 2 s on the Markdown buttons. */
export const COPIED = {
  label: "Copied",
  ms: 1500,
  mdLabel: "Copied. Paste it in your AI",
  mdMs: 2000,
} as const;

export const STEP_ACCOUNT = {
  num: "01",
  title: "Get an account",
  // 2026-12-01 (founders): accounts open after a demo; was "click Start free. You get a 7-day free trial."
  body: { before: "Click ", strong: "Book a demo", after: ". We open your account with you, connect your CRM, and Pancake builds your Brain in a few minutes." },
} as const;

export const MCP_URL = "https://app.pancake.ai/api/mcp";
export const SETUP_LINE = "Set up Pancake by reading https://pancake.ai/install.md and following its instructions";

export type ClientTabId = "claude" | "claude-code" | "chatgpt" | "codex" | "other";

export const STEP_CONNECT = {
  num: "02",
  title: "Connect your AI",
  tabsLabel: "Your AI client",
  tabs: [
    { id: "claude", label: "Claude", logo: "claude" },
    { id: "claude-code", label: "Claude Code", logo: "claude" },
    { id: "chatgpt", label: "ChatGPT", logo: "openai" },
    { id: "codex", label: "Codex", logo: "openai" },
    { id: "other", label: "Other agents", logo: "mcp" },
  ] as const satisfies readonly { id: ClientTabId; label: string; logo: "claude" | "openai" | "mcp" }[],
  claude: {
    steps: {
      openSettings: { before: "On claude.ai or in the desktop app, open ", strong: "Settings → Connectors", mid: " and click ", strong2: "Add custom connector", after: "." },
      name: { before: "Name it ", code: "Pancake", after: " and paste this URL:" },
      add: { before: "Click ", strong: "Add", after: ". A Pancake window opens: pick your workspace and approve." },
      check: "Open a new chat and check the connection:",
    },
    url: MCP_URL,
    checkPrompt: "What's in my Pancake Brain? Answer in five lines.",
    after: "If Claude answers with your company, you're connected, on your phone too.",
  },
  claudeCode: {
    intro: "Paste this line into Claude Code:",
    line: SETUP_LINE,
    manualIntro: "Or run it yourself:",
    manual: `claude mcp add --transport http --scope user pancake ${MCP_URL}`,
    after: { before: "Then type ", code: "/mcp", after: ", select Pancake and sign in." },
  },
  // 2026-10-13 (founder: ChatGPT works with Pancake). The steps are OpenAI's own for a custom
  // MCP server (developers.openai.com, "Add custom MCP server"); ChatGPT signs in with a client
  // ID metadata document, which Pancake's sign-in supports. Whether the option shows depends on
  // the visitor's ChatGPT plan and workspace, hence the last line.
  chatgpt: {
    steps: {
      open: { before: "On chatgpt.com, open ", strong: "Plugins", mid: ", click + and pick ", strong2: "Add custom MCP server", after: "." },
      name: { before: "Name it ", code: "Pancake", after: " and paste this as the server URL:" },
      create: {
        before: "Choose ",
        strong: "OAuth",
        mid: ", accept the warning and click ",
        strong2: "Create as a plugin",
        after: ". Sign in to Pancake when ChatGPT asks: pick your workspace and approve.",
      },
      check: { before: "Install the plugin. In a new chat, type ", code: "@Pancake", after: " and check the connection:" },
    },
    url: MCP_URL,
    checkPrompt: "What's in my Pancake Brain? Answer in five lines.",
    after: "If ChatGPT answers with your company, you're connected.",
    /** also on /chatgpt */
    missing: "No such option? It depends on your ChatGPT plan and workspace. Use Claude or Codex.",
  },
  codex: {
    intro: "Paste this line into Codex:",
    line: SETUP_LINE,
    manualIntro: "Or run it yourself:",
    manual: `codex mcp add pancake --url ${MCP_URL}\ncodex mcp login pancake`,
  },
  other: {
    // 2026-10-07 (audit 7.5): only clients with browser sign-in. The plugin repo marks Cursor
    // "expected to FAIL without CIMD" and Gemini CLI as needing a static client id.
    intro: "VS Code, GitHub Copilot CLI, Factory Droid, goose and others with browser sign-in: paste this line. Cursor can't connect yet.",
    line: SETUP_LINE,
  },
  signIn: "You sign in from your browser. Pancake never asks for an API key, a token or a password.",
} as const;

/** In the tabs of the agents that take skills. The plugins of Claude Code and Codex already include them. */
export const SKILLS = {
  intro: "Then add the skills, which teach your agent how to work with Pancake:",
  line: "Install the Pancake skills by reading https://raw.githubusercontent.com/get-pancake/agent-plugins/main/skills.md and following its instructions.",
} as const;

export const FAQ = {
  h2: "Questions",
  items: [
    { q: "Do I need an API key?", a: "No. You sign in to Pancake in your browser and pick a workspace. Remove access anytime, under Settings\u00a0→ Claude\u00a0&\u00a0Codex." },
    {
      q: "Can Claude do this with one connector per tool?",
      a: "On one tool, yes. Across several, Claude has to match companies and people by itself, at every question, and it keeps no history. Pancake does that work once, for your whole team.",
    },
    /** /compare's own answer */
    COMPARE_FAQ.tools,
    {
      q: "Can Claude change my CRM without me?",
      a: "No. Claude shows you the change first, and nothing runs until you approve it.",
    },
    {
      q: "What does it cost?",
      a: `${OFFER_LINES.sentence} ${OFFER_LINES.start}`,
      /** the campaign copy's answer (GUIDE_OFFER_PATH): the plan its code is for */
      aOffer: `Your code is for the self-serve plan. It starts with a ${TRIAL_LABEL} and ${TRIAL_CREDITS_LABEL}, then costs from ${formatDollars(BASE_LEVEL.dollars)} a month per workspace, 20% less for a year with code ${PROMO_CODE}. Usage runs on credits.`,
      /** Visible only, not in the FAQPage JSON-LD: /pricing is the page that answers it. */
      inJsonLd: false,
    },
  ],
} as const;

/** the site's closing words, and the campaign's code under them */
export const FINAL = {
  title: CLOSING.title,
  body: CLOSING.body,
  cta: "Book a demo",
  /** the campaign copy only */
  note: `Code ${PROMO_CODE} · 20% off the self-serve plan for a year`,
} as const;

export const LOGO_SRC = {
  claude: "/integrations/claude.svg",
  openai: "/integrations/openai.svg",
} as const;
