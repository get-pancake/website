import { BENTO_TITLE, type BentoSlotId } from "@/components/sections/landing-v3/lp-bento-data";
import { OFFER, OFFER_LINES } from "@/lib/offer";

/**
 * The paid search landing pages (2026-11-13): one page per search intent the ads answer, so the
 * searcher lands on the words they typed and the promise the ad made, instead of the homepage or
 * the /claude setup guide. The ads lead with Claude ("Tell Claude who to reach", "Deploy GTM
 * Plays from Claude", "Make Claude your sales machine"), so every page does too, except the
 * ChatGPT page, which leads with ChatGPT the same way.
 *
 *   /claude-for-sales          Claude and MCP for sales, prospecting and lead generation
 *   /lead-generation-software  lead generation software, B2B and AI lead generation
 *   /chatgpt-for-sales         ChatGPT for sales, prospecting and lead generation (2026-11-16:
 *                              the Claude page's twin for people who work in ChatGPT, with
 *                              ChatGPT's own setup from connect-copy.ts)
 *
 * Competitor searches keep their /<tool>-vs-pancake pages and /compare. The page for AI sales
 * agent searches left on 2026-12-16 (lib/retired-pages.mjs): its address opens /claude-for-sales.
 *
 * 2026-11-17: the Claude and ChatGPT pages say the words their searches use, each where it
 * reads naturally: "prospecting" in the lede, "outbound" over the steps, the MCP server in the
 * Claude page's first step (the ChatGPT page's already named it), "lead generation" over the
 * Plays, and "Run your GTM from …" on the closing card.
 *
 * noindex, out of the sitemap and llms.txt, linked from no page (SearchLandingPage.tsx says
 * why). What Pancake costs is lib/offer.ts's: a monthly quote, with no figure and no trial
 * (2026-12-15; check an ad's own words before it runs again). The customer proof is the
 * homepage's own cards (lp-bento-data.ts); the eight ways, the control cards and two FAQ answers
 * were the Claude guide's until 2026-12-21. Linted with the homepage copy (scripts/homepage-lint.mjs).
 */

export type SearchLandingId = "claude-for-sales" | "lead-generation-software" | "chatgpt-for-sales";

type Card = { title: string; body: string };
type Step = { title: string; body: string; /** an example request, shown as a chat message */ ask?: string };
type Qa = { q: string; a: string };

export type SearchLandingCopy = {
  id: SearchLandingId;
  path: `/${SearchLandingId}`;
  meta: { title: string; description: string; ogTitle: string };
  /** H1 = the badge (the searcher's words) + the title (the ad's promise) */
  hero: { badge: string; title: string; lede: string };
  /** One line under the demo film, for a page whose AI is not the one the film shows. */
  filmNote?: string;
  steps: { h2: string; items: readonly [Step, Step, Step] };
  plays: { h2: string; lede: string };
  cards: { h2: string; items: readonly Card[] };
  faq: readonly Qa[];
  final: { title: string; body: string };
};

/* ── shared ───────────────────────────────────────────────────────────────────────────────── */

/** 2026-12-01 (founders): new customers start with a demo, so the primary is Book a demo (it was
 *  Start free) and "Watch demo" still plays the film on the page. */
export const SL_CTA = {
  primary: "Book a demo",
  demo: "Watch demo",
  /** the line under the buttons, here and on the comparison pages (it was the entry price) */
  note: "We’ll map your first workflow together.",
} as const;

/** The film's section name, for the "Watch the demo" anchor. */
export const SL_DEMO_ID = "demo";

/** Three of the homepage's customer cards, three companies (lp-bento-data.ts: Kinro's quote,
 *  Praxis's and Vector Legal's figures). */
export const SL_PROOF: { h2: string; slots: readonly BentoSlotId[] } = {
  h2: BENTO_TITLE,
  slots: ["quoteA", "kpiB", "kpiA"],
};

/** The left column of the Plays section: what people ask for (the demo film's Play, two of the
 *  app's own new-Play suggestions, play-suggestions.ts, and two on a funding round). */
export const SL_EXAMPLES = {
  label: "Example Plays",
  items: [
    "Heads of sales at Series A startups hiring SDRs",
    "Founders of Series A B2B software companies in the US",
    "Heads of sales engaging with posts about outbound",
    "We recruit engineers. Find CTOs at US startups that raised a Series A in the last 90 days.",
    "We design brands. Find marketing heads at New York startups under 50 people that raised a round.",
  ],
} as const;

export const SL_FAQ_HEAD = { h2: "Questions" } as const;

/** Eight ways a Play finds leads. */
export const SL_WAYS = {
  title: "Eight ways a Play finds leads",
  items: [
    "People who engage with posts by a competitor, an expert or your brand",
    "Everyone who reacted to one specific post",
    "People who engage with topics you choose",
    "Companies using a given technology",
    "Companies hiring for a given role",
    "Companies that just raised money",
    "Companies that look like your best customers",
    "A direct match on role, industry, company size and location",
  ],
} as const;

const CONTROL = {
  h2: "You stay in charge",
  cards: [
    { title: "Every draft.", body: "Read and edit any message before it goes out. It leaves from your own account, under your name." },
    { title: "Every credit.", body: "Claude shows the cost of a search before it starts." },
    { title: "Every connection.", body: "Remove an AI anytime in Pancake, under Settings\u00a0→ Claude\u00a0&\u00a0Codex." },
  ],
};

const API_KEY: Qa = { q: "Do I need an API key?", a: "No. You sign in to Pancake in your browser and pick a workspace." };
const SAME_DATA: Qa = { q: "Is it the same data as the app?", a: "Yes. Same Brain, same Plays, same leads." };

const COST: Qa = {
  q: "What does it cost?",
  a: `${OFFER_LINES.sentence} ${OFFER_LINES.start}`,
};

const WHO: Qa = {
  q: "Who is it for?",
  a: "B2B teams with a GTM engineer. If yours already works in Claude, start there.",
};

const FIRST_SEARCH = "Your first search runs right away";

/* ── the pages ──────────────────────────────────────────────────────────────────────── */

export const SEARCH_LANDINGS: Record<SearchLandingId, SearchLandingCopy> = {
  "claude-for-sales": {
    id: "claude-for-sales",
    path: "/claude-for-sales",
    meta: {
      title: "Claude for Sales: Prospecting and Lead Generation in Claude | Pancake",
      description:
        "Use Claude for sales prospecting. Connect Pancake once, then ask Claude for real leads, why each one fits and outreach from your own account.",
      ogTitle: "Claude for sales",
    },
    hero: {
      badge: "Claude for sales",
      title: "Make Claude your sales machine",
      lede: "Connect Pancake once. Then Claude does your prospecting: it finds real leads, tells you why each one fits and writes to them from your own account.",
    },
    steps: {
      h2: "Tell Claude who to reach",
      items: [
        {
          title: "Connect Pancake",
          // Claude's custom connector is Pancake's MCP server (guide-copy.ts STEP_CONNECT.claude: MCP_URL)
          body: "Add Pancake's MCP server as a connector in Claude and sign in with your browser. No API key. Pancake reads your website and builds your Brain.",
        },
        {
          title: "Ask in plain English",
          body: "Pancake turns your request into a Play, a search that keeps running. Claude shows you the cost before it starts.",
          ask: "Find heads of sales at Series A startups hiring SDRs.",
        },
        {
          title: "Pancake reaches out",
          body: "Every lead comes with why it fits. Add the ones you want to a sequence: Pancake writes each a personal message in your voice, sent from your own account.",
        },
      ],
    },
    plays: {
      h2: "Deploy GTM Plays from Claude",
      lede: "A Play is one GTM idea turned into a search that keeps running. Run one per audience.",
    },
    cards: { h2: CONTROL.h2, items: CONTROL.cards },
    faq: [
      {
        q: "Does it work in Claude Code, ChatGPT and Codex?",
        a: "Yes. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in, and it has its own app too.",
      },
      API_KEY,
      SAME_DATA,
      COST,
      WHO,
    ],
    final: { title: "Run your GTM from Claude", body: "Book a demo, connect Claude, create one Play. New leads keep coming." },
  },

  "lead-generation-software": {
    id: "lead-generation-software",
    path: "/lead-generation-software",
    meta: {
      title: "Lead Generation Software for B2B: Warm Leads That Keep Coming | Pancake",
      description:
        "B2B lead generation software. Tell Pancake who you want to reach: it finds them, checks they fit and keeps searching, with a reason on every lead.",
      ogTitle: "Lead generation software",
    },
    hero: {
      badge: "Lead generation software",
      title: "Warm leads that keep coming",
      lede: "Tell Pancake who you want to reach. It finds them, checks they fit and keeps searching, with a reason on every lead.",
    },
    steps: {
      h2: "From one sentence to warm leads",
      items: [
        {
          title: "Add your website",
          body: "Pancake reads it and builds your Brain: what you sell, who buys it, your competitors and your voice.",
        },
        {
          title: "Say who you want",
          body: "One sentence, in the app or from Claude. Pancake builds the Play, and it keeps searching on its own.",
          ask: "Find founders of Series A B2B software companies in the US.",
        },
        {
          title: "Get leads with a reason",
          body: "Every lead comes with why it fits. Find a work email or phone number, export the leads to your CRM, or let Pancake write to them from your own account.",
        },
      ],
    },
    plays: {
      h2: "B2B leads from live signals",
      lede: "One Play per audience. Each keeps searching on its own, and every lead comes with why it fits.",
    },
    cards: {
      h2: OFFER.title,
      items: OFFER.rows.map((row) => ({ title: row.label, body: row.body })),
    },
    faq: [
      {
        q: "Where do the leads come from?",
        a: "Pancake searches 50+ data providers and live signals: posts people engage with, open roles, funding rounds and tech stacks. Each lead is checked against the ideal customer in your Brain.",
      },
      {
        q: "Can I export my leads?",
        a: "Yes. Download a Play's leads as CSV, or send the ones you pick to HubSpot, Attio, Pipedrive and other CRMs.",
      },
      {
        q: "Does it reach out for me?",
        a: "When you want it to. Add leads to a sequence and Pancake writes each one a personal message, sent from your own account. A reply stops the sequence.",
      },
      COST,
      WHO,
    ],
    final: {
      title: FIRST_SEARCH,
      body: "Book a demo, add your website and say who you want. New leads keep coming.",
    },
  },

  "chatgpt-for-sales": {
    id: "chatgpt-for-sales",
    path: "/chatgpt-for-sales",
    meta: {
      title: "ChatGPT for Sales: Prospecting and Lead Generation in ChatGPT | Pancake",
      description:
        "Use ChatGPT for sales prospecting. Connect Pancake once, then ask ChatGPT for real leads, why each one fits and outreach from your own account.",
      ogTitle: "ChatGPT for sales",
    },
    hero: {
      badge: "ChatGPT for sales",
      title: "Make ChatGPT your sales machine",
      lede: "Connect Pancake once. Then ChatGPT does your prospecting: it finds real leads, tells you why each one fits and writes to them from your own account.",
    },
    // The film is recorded in Claude. (No "@Pancake" here: homepage-lint reads it as a Slack mention.)
    filmNote: "The film shows Claude. ChatGPT works the same way once Pancake is connected.",
    steps: {
      h2: "Tell ChatGPT who to reach",
      items: [
        {
          // The setup is connect-copy.ts's ChatGPT steps (custom MCP server, OAuth sign-in).
          title: "Connect Pancake",
          body: "Add Pancake to ChatGPT as a custom MCP server and sign in with your browser. No API key. Pancake reads your website and builds your Brain.",
        },
        {
          title: "Ask in plain English",
          body: "Say who to reach in a ChatGPT chat. Pancake turns it into a Play, a search that keeps running. ChatGPT shows you the cost before it starts.",
          ask: "Find heads of sales at Series A startups hiring SDRs.",
        },
        {
          title: "Pancake reaches out",
          body: "Every lead comes with why it fits. Add the ones you want to a sequence: Pancake writes each a personal message in your voice, sent from your own account.",
        },
      ],
    },
    plays: {
      h2: "Deploy GTM Plays from ChatGPT",
      lede: "A Play is one GTM idea turned into a search that keeps running. Run one per audience.",
    },
    // The guide's control cards, with ChatGPT in the credit line (connect-copy.ts sharedKnow).
    cards: {
      h2: CONTROL.h2,
      items: [
        CONTROL.cards[0],
        { title: "Every credit.", body: "ChatGPT shows the cost of a search before it starts." },
        CONTROL.cards[2],
      ],
    },
    faq: [
      {
        // connect-copy.ts: "No custom server option? It depends on your ChatGPT plan and workspace."
        q: "Which ChatGPT plans can connect Pancake?",
        a: "Pancake connects to ChatGPT as a custom MCP server, and whether you can add one depends on your ChatGPT plan and workspace settings. If yours can't, connect Claude or Codex, or use the Pancake app.",
      },
      {
        q: "How do I connect it?",
        a: "On chatgpt.com, open Plugins, click + and pick Add custom MCP server. Paste Pancake's server URL, choose OAuth and sign in to Pancake in your browser. pancake.ai/chatgpt has the four steps.",
      },
      API_KEY,
      COST,
      {
        q: WHO.q,
        a: "B2B teams with a GTM engineer. If yours already works in ChatGPT, start there.",
      },
    ],
    final: {
      title: "Run your GTM from ChatGPT",
      body: "Book a demo, connect ChatGPT, create one Play. New leads keep coming.",
    },
  },
};
