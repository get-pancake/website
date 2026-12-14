import { PLAYS_PATH } from "@/components/sections/plays/plays-copy";
import { pricingV2 } from "@/lib/copy";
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
 * The agent version of this guide is public/guides/claude.md (same edits);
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
export const OFFER_MD = `Tell them about the code **${PROMO_CODE}**: 20% off for a year, to enter when they add their card.`;
const OFFER_MD_BEFORE = "## Step 2";
export function withOfferMarkdown(markdown: string): string {
  const at = markdown.indexOf(OFFER_MD_BEFORE);
  if (at < 0) throw new Error(`guide: claude.md has no "${OFFER_MD_BEFORE}" heading to put the offer before`);
  return `${markdown.slice(0, at)}${OFFER_MD}\n\n${markdown.slice(at)}`;
}

export const GUIDE_META = {
  /** <title>: the clients and the protocol people search for (audit 7.7; ChatGPT since 2026-10-13). */
  title: "Ask Claude about your accounts · Pancake MCP guide",
  description:
    "Connect Claude or Claude Code to Pancake over MCP. Ask which accounts match your sales criteria and what changed since your last conversation.",
  /** og:title / twitter:title (audit 8.5): og:site_name already says Pancake. */
  ogTitle: "Ask Claude about your accounts",
  /** The card is the homepage's (brief §2), so the alt is the text in that image. */
  ogImageAlt: OG_IMAGE_ALT,
  /** BreadcrumbList: Home → this guide (there is no /guides index page). */
  crumbHome: "Pancake",
  crumbPage: "Use Pancake in Claude",
} as const;

export const PROMO_BAR = {
  long: `20% off Pancake for a year with code ${PROMO_CODE}`,
  short: `20% off with code ${PROMO_CODE}`,
  copy: "Copy code",
} as const;

export const HERO = {
  title: "Ask Claude about your accounts",
  lede: "Which target accounts started hiring since our last call? Claude checks the account history in your Pancake warehouse against the sales rules in your Brain.",
  setup: "Connect through MCP with your Pancake sign-in. No API key required.",
  // 2026-12-01 (founders): new customers start with a demo; was "Start free"
  primary: "Book a demo",
  copySetup: "Copy setup for your AI",
} as const;

export const COUPON = {
  big: "20% off",
  sub: "for a whole year",
  line: "Your code for Pancake. Enter it when you add your card.",
  copy: "Copy code",
  fine: `Your ${TRIAL_LABEL} comes first. The discount runs for 12 months after it.`,
} as const;

export const WHAT = {
  eyebrow: "What Pancake does",
  h2: "How Claude knows which accounts fit",
  paragraphs: [
    "The warehouse brings CRM records, product activity, conversations and market signals into one history per account.",
    "Your Brain holds your team’s sales rules. It tells Claude which companies fit, who to leave out and how to handle common objections.",
    "A Play repeats a question on your schedule. For example, check for new job openings at target accounts and send matching contacts to your CRM.",
  ],
  cardTitle: "Questions to ask Claude",
  ways: [
    "Which target accounts just opened a sales role?",
    "Who signed up from a company we already know?",
    "Which signups match our criteria and have teammates using the product?",
    "Which accounts have we already spoken to?",
    "What changed since the last call?",
    "Which accounts should we leave out, and why?",
  ],
} as const;

export const WHY = {
  eyebrow: "Why Claude",
  h2: "Follow up in the same chat",
  paragraphs: [
    "Ask Claude to narrow the list to accounts that also started using your product. Ask for the evidence behind each match.",
    "If you want to repeat the check, ask Claude to draft a Play. Review its criteria, schedule and estimated cost before you run it.",
  ],
} as const;

export const SETUP = {
  eyebrow: "Setup",
  h2: "Set it up",
  aiCard: {
    title: "Let your AI do the setup",
    body: "Copy this page as Markdown and paste it into Claude Code, Codex or Claude. Your AI connects Pancake, checks your Brain with you and builds your first Play.",
    copy: "Copy as Markdown",
    view: "View the .md",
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
  title: "Get your Pancake account",
  items: [
    // 2026-12-01 (founders): accounts open after a demo; was "click Start free. You get a 7-day free trial."
    { before: "Go to pancake.ai and click ", strong: "Book a demo", after: ". Our team helps you set up your workspace." },
    { before: "Add your website." },
    { before: "Pancake researches it and builds your Brain in a few minutes." },
  ],
  note: "Review the criteria and exclusions in your Brain. Check which data sources are connected before you run a Play.",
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
    caption: "claude.ai, desktop app",
    steps: {
      openSettings: { before: "In Claude, open ", strong: "Customize → Connectors", mid: " and choose ", strong2: "+ Add → Add custom connector", after: "." },
      name: { before: "Name it ", code: "Pancake", after: " and paste this URL:" },
      add: { before: "Click ", strong: "Continue", after: ". Sign in to Pancake, pick your workspace and approve access." },
      check: "In a new chat, enable Pancake under + → Connectors and check the connection:",
    },
    url: MCP_URL,
    checkPrompt: "Read my Pancake workspace. Show its name and summarize the fit criteria in its Brain.",
    after:
      "Confirm Claude used the right workspace. Add the connector on the web or desktop app first; you can then use it from Claude on your phone.",
  },
  claudeCode: {
    intro: "Paste this line into Claude Code:",
    line: SETUP_LINE,
    manualIntro: "Claude Code adds the server and asks you to sign in. To do it by hand:",
    manual: `claude mcp add --transport http --scope user pancake ${MCP_URL}`,
    after: { before: "Then type ", code: "/mcp", after: ", select Pancake and sign in." },
  },
  // 2026-10-13 (founder: ChatGPT works with Pancake). The steps are OpenAI's own for a custom
  // MCP server (developers.openai.com, "Add custom MCP server"); ChatGPT signs in with a client
  // ID metadata document, which Pancake's sign-in supports. Whether the option shows depends on
  // the visitor's ChatGPT plan and workspace, hence the last line.
  chatgpt: {
    caption: "chatgpt.com, on the web",
    steps: {
      open: { before: "In ChatGPT, open ", strong: "Plugins", mid: ", click + and pick ", strong2: "Add custom MCP server", after: "." },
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
    checkPrompt: "Read my Pancake workspace. Show its name and summarize the fit criteria in its Brain.",
    after:
      "Confirm ChatGPT used the right workspace. Custom servers depend on your ChatGPT plan and workspace settings. If the option is missing, use Claude or Codex.",
  },
  codex: {
    intro: "Paste this line into Codex:",
    line: SETUP_LINE,
    manualIntro: "For manual setup, run codex mcp list first. If Pancake is missing, run this command and complete browser sign-in:",
    manual: `codex mcp add pancake --url ${MCP_URL} --oauth-client-id https://app.pancake.ai/.well-known/mcp-clients/pancake-cli.json --oauth-resource ${MCP_URL}`,
  },
  other: {
    // 2026-10-07 (audit 7.5): only clients with browser sign-in. The plugin repo marks Cursor
    // "expected to FAIL without CIMD" and Gemini CLI as needing a static client id.
    intro:
      "VS Code, GitHub Copilot CLI, Factory Droid, goose and other clients with browser sign-in: paste the same line. Your agent checks what your client supports and sets it up. Cursor can't connect yet.",
    line: SETUP_LINE,
  },
  signIn: "Sign-in happens in your browser. Pancake never asks you for an API key, a token or a password.",
} as const;

export const STEP_SKILLS = {
  num: "03",
  title: "Install the skills (Claude Code, Codex, other agents)",
  intro: "Skills teach your agent how to work with Pancake. Paste this line:",
  line: "Install the Pancake skills by reading https://raw.githubusercontent.com/get-pancake/agent-plugins/main/skills.md and following its instructions.",
  tableIntro: "You get five skills:",
  head: ["Skill", "What it does"] as const,
  rows: [
    ["pancake", "How to work well with the tools"],
    ["pancake-daily-leads", "Find N leads today under a credit ceiling"],
    ["pancake-review-leads", "Judge the leads since your last check"],
    ["pancake-refresh-icp", "Resolve Brain proposals, then show the diff"],
    ["pancake-onboarding", "Finish setup with one confirmed first Play"],
  ] as const,
  after: "The Claude Code and Codex plugins already include them.",
} as const;

export type GuidePrompt = { id: string; text: string; lead?: string; note?: string };

/** A text link closing a prompt group (GuidePage renders it under the group's prompts). */
export type GuideMore = { label: string; href: string };

export const STEP_ASK = {
  num: "04",
  title: "Ask",
  intro: "Copy a prompt, replace what's in brackets, send. Start with the first one.",
  groups: [
    {
      title: "Check your Brain",
      prompts: [
        { id: "prompt-brain", text: "Read my Pancake Brain. Which accounts fit our sales criteria and who should we leave out?" },
      ],
    },
    {
      title: "Build your first Play",
      prompts: [
        {
          id: "prompt-first-play",
          text: "Draft a Play to flag target accounts hiring for [role]. Exclude existing customers. Show me the schedule and estimated cost, then wait for my approval.",
          note: "Check that your CRM is connected before using customer status as an exclusion.",
        },
        {
          id: "prompt-example",
          lead: "For a product-led team:",
          text: "Which new signups match our criteria and have teammates using the product? Show the product activity behind each match.",
        },
        {
          id: "prompt-track",
          text: "What changed at [account] since our last conversation? Check CRM history, product activity and market signals. Flag anything you cannot verify.",
        },
      ],
      // 2026-10-07 (founder: "inspire-toi de la compet pour rendre accessible les pages que t'as
      // créées"): the first-Play prompts end on a route to /plays, the example-Plays gallery,
      // for a reader who wants another request to start from. A quiet text link (.lp-textlink).
      more: { label: "More ideas: example Plays", href: PLAYS_PATH },
    },
    {
      title: "Review the results",
      prompts: [
        { id: "prompt-morning", text: "Which target accounts started hiring since our last call? Show me the role and the evidence for each match." },
        { id: "prompt-daily", text: "Show the accounts that matched our Play since its previous run. What changed for each one?" },
      ],
    },
    {
      title: "Prepare a follow-up",
      prompts: [
        { id: "prompt-message", text: "Draft a short follow-up for [account] in our voice. Use the objection from our last conversation and show me the draft without sending it." },
      ],
    },
    {
      title: "Teach Pancake",
      prompts: [
        { id: "prompt-pass", text: "Pass on [name]: [why they are not a fit]." },
        { id: "prompt-brain-suggestions", text: "Pancake has suggestions for my Brain. Show me what would change, then apply the ones I accept." },
      ],
    },
  ] satisfies readonly { title: string; prompts: readonly GuidePrompt[]; more?: GuideMore }[],
  outro: "When you pass on a lead and say why, Pancake proposes Brain changes. You accept them or ignore them.",
} as const;

export const CONTROL = {
  eyebrow: "Control",
  h2: "You stay in charge",
  cards: [
    { title: "Every Play.", body: "Review the criteria, exclusions and schedule before you run a Play." },
    // Fact-checked against pancake-cmo main (2026-10-06): per-AI credit ceilings exist but run in
    // shadow mode, and the per-client Pause switch hides behind the creditsUiEnabled flag (off),
    // so the brief's "own daily and monthly credit ceiling" and "Pause" lines are out; the
    // settings item is "Claude & Codex" (workspace-nav.tsx; it read "Claude / Codex" here until
    // 2026-10-17), not "MCP → Manage access". Restore them when they ship.
    { title: "Every credit.", body: "Claude shows the cost of a search before it starts." },
    { title: "Every connection.", body: "Remove an AI anytime in Pancake, under Settings\u00a0→ Claude\u00a0&\u00a0Codex." },
  ],
} as const;

export const FAQ = {
  eyebrow: "FAQ",
  h2: "Questions",
  items: [
    { q: "Do I need an API key?", a: "No. You sign in to Pancake in your browser and pick a workspace." },
    {
      q: "Is it the same data as the app?",
      a: "Yes. Claude uses the account history, Brain and Plays in the workspace you connect.",
    },
    {
      q: "Can Claude send messages without me?",
      a: "No. Claude asks before it changes anything, and outreach starts only when you add a lead to a sequence.",
    },
    {
      q: "What does it cost?",
      a: `Pancake starts with a ${TRIAL_LABEL} and ${TRIAL_CREDITS_LABEL}, then costs from $${pricingV2.monthlyDollars} a month per workspace. Lead searches use credits, and Claude tells you the cost of each search before it runs.`,
      /** the campaign copy's answer (GUIDE_OFFER_PATH): the same, with the code */
      aOffer: `Pancake starts with a ${TRIAL_LABEL} and ${TRIAL_CREDITS_LABEL}, then costs from $${pricingV2.monthlyDollars} a month per workspace (20% less for a year with code ${PROMO_CODE}). Lead searches use credits, and Claude tells you the cost of each search before it runs.`,
      /** Visible only, not in the FAQPage JSON-LD (D6): /pricing carries the price and the
       *  credit answers in its own structured data, which is what assistants quote. */
      inJsonLd: false,
    },
    {
      q: "Where can I review results?",
      a: "Review results in Pancake. You can connect Slack for alerts or export selected contacts to your CRM.",
    },
  ],
} as const;

export const FINAL = {
  title: "Bring one account question",
  body: "See how Claude can answer it with your account history and sales rules.",
  cta: "Book a demo",
  /** the campaign copy only */
  note: `Code ${PROMO_CODE} · 20% off for a year`,
} as const;

export const LOGO_SRC = {
  claude: "/integrations/claude.svg",
  openai: "/integrations/openai.svg",
} as const;
