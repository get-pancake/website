import { CONTROL, FAQ, FINAL, WHAT } from "@/components/sections/guide-claude/guide-copy";
import { BENTO_TITLE, type BentoSlotId } from "@/components/sections/landing-v3/lp-bento-data";
import {
  BASE_LEVEL,
  PHONE_CREDITS,
  WORK_EMAIL_CREDITS,
  formatCredits,
  formatDollars,
  leadsEstimateLabel,
} from "@/lib/pricing";
import { TRIAL_CARD_REQUIREMENT, TRIAL_CREDITS_LABEL, TRIAL_LABEL } from "@/lib/trial";

/** Each paid-search URL keeps its own search intent. The routes remain unlisted and noindex. */
export type SearchLandingId = "claude-for-sales" | "ai-sales-agents" | "lead-generation-software" | "chatgpt-for-sales";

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
  steps: { eyebrow: string; h2: string; items: readonly [Step, Step, Step] };
  plays: { eyebrow: string; h2: string; lede: string };
  cards: { eyebrow: string; h2: string; items: readonly Card[] };
  faq: readonly Qa[];
  final: { title: string; body: string };
};

/* ── shared ───────────────────────────────────────────────────────────────────────────────── */

/** 2026-12-01 (founders): new customers start with a demo, so the primary is Book a demo (it was
 *  Start free) and "Watch demo" still plays the film on the page. */
export const SL_CTA = {
  primary: "Book a demo",
  demo: "Watch demo",
} as const;

/** Under the hero buttons: the entry price. It named the free trial first until 2026-12-01. */
export const SL_PRICE_LINE = `From ${formatDollars(BASE_LEVEL.dollars)} a month per workspace.`;

/** The film's section name, for the "Watch the demo" anchor. */
export const SL_DEMO_ID = "demo";

/** Three of the homepage's customer cards, three companies (lp-bento-data.ts: Kinro's quote,
 *  Praxis's and Vector Legal's figures). */
export const SL_PROOF: { eyebrow: string; h2: string; slots: readonly BentoSlotId[] } = {
  eyebrow: "Customers",
  h2: BENTO_TITLE,
  slots: ["quoteA", "kpiB", "kpiA"],
};

export const SL_EXAMPLES = {
  label: "Example Plays",
  items: [
    "Flag new signups from companies with an open deal.",
    "Show accounts where several teammates started using our product.",
    "Find target companies hiring a sales leader.",
    "Watch for new funding at accounts we spoke to last quarter.",
    "Send matching contacts to our CRM and skip existing customers.",
  ],
} as const;

export const SL_FAQ_HEAD = { eyebrow: "FAQ", h2: "Questions" } as const;

/** The examples also appear on the ChatGPT and market research pages. */
export const SL_WAYS = { title: "Questions to ask your agent", items: WHAT.ways } as const;

/** One of the Claude guide's FAQ answers, by its question: a renamed question fails the build. */
function guideQa(q: string): Qa {
  const item = FAQ.items.find((f) => f.q === q);
  if (!item) throw new Error(`search landing: the Claude guide has no FAQ "${q}" (guide-copy.ts)`);
  return { q: item.q, a: item.a };
}

const COST: Qa = {
  q: "What does it cost?",
  a: `Pancake starts with a ${TRIAL_LABEL} and ${TRIAL_CREDITS_LABEL}, then costs from ${formatDollars(BASE_LEVEL.dollars)} a month per workspace. ${TRIAL_CARD_REQUIREMENT}.`,
};

const WHO: Qa = {
  q: "Who is it for?",
  a: "Sales, growth and revenue operations teams that want people and AI agents to work from the same account history and sales rules.",
};

const SAVED_QUESTIONS: Qa = {
  q: "Can we keep the results up to date?",
  a: "Save the question as a View. A Play keeps the results current on the schedule you choose. You decide whether to share the results or take action.",
};

const PLAYS_LEDE = "Save a question as a View. Run a Play on your schedule to keep the results current.";

/* ── the pages ──────────────────────────────────────────────────────────────────────── */

export const SEARCH_LANDINGS: Record<SearchLandingId, SearchLandingCopy> = {
  "claude-for-sales": {
    id: "claude-for-sales",
    path: "/claude-for-sales",
    meta: {
      title: "Claude for Sales | Prioritize Accounts with Pancake",
      description: "Ask Claude which deals to revisit. Pancake brings CRM history, product usage and market signals into a revenue data warehouse for your team and its agents.",
      ogTitle: "Claude for sales",
    },
    hero: {
      badge: "Claude for sales",
      title: "Ask Claude which deals to revisit",
      lede: "Pancake gives Claude the account history your sales team uses. See which stalled deals show new activity and what changed since your last call.",
    },
    steps: {
      eyebrow: "Account research",
      h2: "Find a reason to follow up",
      items: [
        {
          title: "Connect Pancake",
          body: "Add Pancake’s MCP server in Claude and sign in. Claude can now use the CRM records, product activity and market signals in your revenue data warehouse.",
        },
        {
          title: "Ask what changed",
          body: "Claude checks each account against your team’s rules in the Brain.",
          ask: "Which accounts we lost last quarter are hiring sales reps now?",
        },
        {
          title: "Read the evidence",
          body: "Review the new job openings alongside the last conversation. Decide which deals to reopen and who should follow up.",
        },
      ],
    },
    plays: {
      eyebrow: "Plays",
      h2: "Keep your account list current",
      lede: PLAYS_LEDE,
    },
    cards: { eyebrow: CONTROL.eyebrow, h2: CONTROL.h2, items: CONTROL.cards },
    faq: [
      {
        q: "Does it work in Claude Code, ChatGPT and Codex?",
        a: "Yes. Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in, and it has its own app too.",
      },
      guideQa("Do I need an API key?"),
      guideQa("Is it the same data as the app?"),
      SAVED_QUESTIONS,
      COST,
      WHO,
    ],
    final: { title: FINAL.title, body: FINAL.body },
  },

  "ai-sales-agents": {
    id: "ai-sales-agents",
    path: "/ai-sales-agents",
    meta: {
      title: "Account Data for AI Sales Agents | Pancake",
      description: "Give your AI sales agent the CRM history, product activity and sales rules it needs to explain which accounts deserve attention.",
      ogTitle: "Account data for AI sales agents",
    },
    hero: {
      badge: "AI sales agents",
      title: "Give your agent the full account history",
      lede: "Pancake is the revenue data warehouse your team and its AI agents share. Ask which accounts to prioritize and see the evidence behind each answer.",
    },
    steps: {
      eyebrow: "How it works",
      h2: "Give your agent the rules your reps use",
      items: [
        {
          title: "Match the records",
          body: "Pancake connects people and companies across your CRM, product activity and market data. Each account has one history.",
        },
        {
          title: "Define a good fit",
          body: "Your Brain holds your team’s criteria and exclusions. Your agent applies them to each account.",
          ask: "Which new trials match our buyer profile? Leave out customers and open deals.",
        },
        {
          title: "Choose the next step",
          body: "See which criteria each account met. Review the list with your team or send selected contacts to your CRM.",
        },
      ],
    },
    plays: {
      eyebrow: "Plays",
      h2: "Keep your agent up to date",
      lede: PLAYS_LEDE,
    },
    cards: {
      eyebrow: "Control",
      h2: "You set the rules",
      items: [
        { title: "Your criteria.", body: "Define which accounts qualify and who to leave out." },
        { title: "Your schedule.", body: "Decide when to check for changes and when to pause a Play." },
        { title: "Your actions.", body: "Keep a list for review, share it in Slack or choose who to contact." },
      ],
    },
    faq: [
      {
        q: "Which AI agents can use Pancake?",
        a: "Connect Claude, Claude Code, ChatGPT or Codex to a Pancake workspace over MCP. You can also work directly in Pancake.",
      },
      {
        q: "Does a match trigger outreach?",
        a: "You choose whether to reach out. Your team can review the results without starting a sequence.",
      },
      SAVED_QUESTIONS,
      guideQa("Where can I review results?"),
      COST,
    ],
    final: {
      title: "Bring your qualification rules",
      body: "See how your agent can apply them to an account and explain the result.",
    },
  },

  "lead-generation-software": {
    id: "lead-generation-software",
    path: "/lead-generation-software",
    meta: {
      title: "B2B Lead Generation from Market Signals | Pancake",
      description: "Find companies showing buying signals, check the history in your CRM and see which contacts match your sales team’s rules.",
      ogTitle: "B2B lead generation from market signals",
    },
    hero: {
      badge: "B2B lead generation",
      title: "Find the companies that fit right now",
      lede: "Pancake matches hiring and funding signals to your CRM and product data. See which companies meet your criteria, who you already know and why each account fits.",
    },
    steps: {
      eyebrow: "How it works",
      h2: "Turn market changes into a shortlist",
      items: [
        {
          title: "Define your market",
          body: "Your team sets the buyer profile and exclusions in the Brain. Your AI agent can use the same rules.",
        },
        {
          title: "Look for a change",
          body: "Pancake connects market signals to the account history in your revenue data warehouse.",
          ask: "Find US software companies that raised a Series A and are hiring a sales leader.",
        },
        {
          title: "Review the matches",
          body: "Check the evidence and prior conversations. Choose which people to research further or export to your CRM.",
        },
      ],
    },
    plays: {
      eyebrow: "Plays",
      h2: "Track new accounts as they qualify",
      lede: PLAYS_LEDE,
    },
    cards: {
      eyebrow: "Pricing",
      h2: `One plan, from ${formatDollars(BASE_LEVEL.dollars)} a month`,
      items: [
        { title: "Your whole team.", body: "Teammates share the same account history, Plays and monthly credits." },
        {
          title: `About ${leadsEstimateLabel(BASE_LEVEL.credits)} leads a month.`,
          body: `On ${formatCredits(BASE_LEVEL.credits)} credits. A narrow audience costs more, and Pancake shows the estimate before a search runs.`,
        },
        {
          title: "Emails and phone numbers.",
          body: `A work email is ${WORK_EMAIL_CREDITS} credits, a phone number ${PHONE_CREDITS}. Nothing is charged when none is found.`,
        },
      ],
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
      title: "Bring your target market",
      body: "See which signals matter to your team and how to track them.",
    },
  },

  "chatgpt-for-sales": {
    id: "chatgpt-for-sales",
    path: "/chatgpt-for-sales",
    meta: {
      title: "ChatGPT for Sales | Qualify Signups with Pancake",
      description: "Ask ChatGPT which signups need sales attention. Pancake connects product usage, CRM records and your team’s qualification rules.",
      ogTitle: "ChatGPT for sales",
    },
    hero: {
      badge: "ChatGPT for sales",
      title: "Ask ChatGPT which signups to prioritize",
      lede: "Pancake brings product activity and CRM history into one revenue data warehouse. ChatGPT can see which teams are using your product and which already have a deal in progress.",
    },
    filmNote: "The demo shows Claude. You can ask the same questions in ChatGPT once you connect Pancake.",
    steps: {
      eyebrow: "Signup qualification",
      h2: "Find the trials your sales team should review",
      items: [
        {
          title: "Connect Pancake",
          body: "Add Pancake as a custom MCP server in ChatGPT and sign in. Your agent uses the same workspace as your team.",
        },
        {
          title: "Ask about usage",
          body: "ChatGPT checks product activity against your team’s qualification rules in the Brain.",
          ask: "Which new trials have several active teammates and no open deal?",
        },
        {
          title: "Check the history",
          body: "Review the people, product activity and past conversations behind each match. Decide which accounts deserve a follow-up.",
        },
      ],
    },
    plays: {
      eyebrow: "Plays",
      h2: "See which trials qualify over time",
      lede: PLAYS_LEDE,
    },
    // The guide's control cards, with ChatGPT in the credit line (connect-copy.ts sharedKnow).
    cards: {
      eyebrow: CONTROL.eyebrow,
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
      guideQa("Do I need an API key?"),
      COST,
      SAVED_QUESTIONS,
      WHO,
    ],
    final: {
      title: "Bring a signup question",
      body: "See how ChatGPT can answer it with the same account history your team uses.",
    },
  },
};
