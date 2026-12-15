/**
 * The vision homepage's copy (2026-11-09). Every sentence the vision sections render lives here,
 * and every table they draw lives in lp-vision-tables.ts, so scripts/homepage-lint.mjs reads both
 * (FILES). Rendered by LpVision.tsx.
 *
 * The story, in the founder's words: revenue is now an engineering job run by non-engineers; the
 * best revenue teams build their own data warehouse; someone has to do the engineering, and
 * Pancake does. Pancake is the "unified context and data layer for the best revenue teams". The page says "revenue" where it first said "GTM" (founder, the same day): the
 * headline, the lede and every section line.
 * Since the landing page meeting of 2026-11-11 the page is: the window (Claude beside Pancake's
 * table), the statement and the 1-2-3 (connect your sources, connect the dots with market
 * signals, find who to contact and when), the bottle ("tons of data, a fraction used"), the
 * clouds ("What your agent can do with Pancake", four features), what customers got, the close,
 * the pricing. (The three cards "Pancake is the revenue data warehouse." came off the page the
 * same day, on the founder's word.)
 * The two layers stay the story: the data layer (the tables of companies and people, a datapoint
 * each time a signal lands) and, on top of it, the Brain, the context layer that makes the next
 * best Play possible (founder: "the brain is a context layer on top of a datalayer (enabling
 * next best play)").
 *
 * Rules kept: "your agent" is the visitor's own (Claude, Codex); no person is named and no real
 * company carries an invented fact; the founder's figures are written exactly so: "50+ data
 * providers" (on every page since 2026-11-12; it was "30+") and "130+ tools" (it was "about
 * 100"). Vendors: a source or a kind of signal is shown with a tool's own mark.
 *
 * 2026-11-12, the founder's copy pass (his wording, word for word): the bodies of steps 01 and 02
 * and of three features open on Pancake and a verb, not on a list; a body says what its picture
 * shows (the texting picture is new signups and a list; the merge picture is three records, two
 * of them with an email).
 */

import { BASE_LEVEL, formatCredits } from "@/lib/pricing";

/* The hero is the designer's (LpHero): its H1, "The revenue data warehouse for agents" since
   2026-12-14, is in LpAudienceHeadline.tsx, and its lede is SITE_DESCRIPTION (lib/copy.ts: it is
   also the page's description). The sections under the window are the 2026-11-12 ones: on
   2026-12-14 the founder kept them over a rewrite ("keep from the current landing page what's
   below", "I dont like the new copies like 'Which customers are running out of seats?'"). */

/**
 * The window under the hero: Claude on the left, Pancake's tables on the right, a handle between
 * the two (founder 2026-11-11: "un espece de petit rideau qu'on peut deglisser a droite a gauche
 * qui montre Claude d'un cote et l'infra de l'autre", to show Claude runs on Pancake; his last
 * word on the sides, "Claude sur la gauche finalement et Pancake sur la droite").
 * Since 2026-12-08 the window shows three use cases, one at a time, each a tab under the card
 * (the founders, 2026-12-07: buyers ask what Pancake lets them do; "ça pourrait être 3 tabs … en
 * fonction des 3 use case", the TAM first). They are the three ways revenue teams use it:
 *   tam        a sales-led team and its TAM, thousands of companies: which accounts to work now,
 *              from the signals across all of them
 *   signups    a product-led team and its signups, about a thousand a day: which ones are worth a
 *              call (their PQL score: who signed up, their company, what they do in the product)
 *   accounts   an ABM team and its target accounts, about twenty: every signal on each (visits,
 *              a new executive, funding, hiring), crossed
 * Each one is the same story in its own data, told the same way: the tables work by themselves
 * (lp-vision-tables.ts); Claude is given one standing order and narrows the view; the data brings
 * the account that stops you; Claude says so and acts on it by itself, nothing more asked (since
 * 2026-12-14); and what it brings goes to the team's CRM. VISION_CURTAIN is the window's own chrome, the same in all
 * three; VISION_CASES is each case's copy, in the tabs' order.
 * `thread` is the conversation, in order. A line is what you type (`ask`), a call Claude makes
 * (`tool`, drawn as the page's Claude scene draws a call: what it is doing, then what came back;
 * `name` is what it is about, `count` ticks up, `run` is a call that acts) or what Claude says
 * (`say`, one or two short sentences). `id` is the name the take knows the line by.
 */
export type CurtainLine =
  | { id: string; ask: string }
  | { id: string; tool: string; name?: string; doing?: string; done: string; count?: number; run?: true }
  | { id: string; say: string };
/** a view bar's sort: the column, the direction */
export type CurtainSort = { column: string; dir: string };
export type VisionCaseId = "tam" | "signups" | "accounts";
export type VisionCase = {
  id: VisionCaseId;
  /** its tab under the card, after VISION_CURTAIN.your ("Your TAM"); a phone shows it alone */
  pill: string;
  /** what plays in the window for this case, for assistive tech (the window is a picture) */
  label: string;
  thread: readonly CurtainLine[];
  /** The main table's view bar. The filter is a button until Claude sets it; then it is what was
      set (the column, the test, the value) and the count says how many rows the view holds, at
      three moments: filtered, then after what the data does next (a merge, a row that comes in).
      `all` is the table's own count. */
  filter: { idle: string; column: string; test: string; value: string; all: string; some: readonly [string, string, string] };
  /** the main table's sort; `before`: the one it has until Claude's filter brings this one */
  sort: CurtainSort & { before?: CurtainSort };
  /** the other tables' own sorts, in their view bars, by table */
  sorts: Readonly<Record<string, CurtainSort>>;
};

export const VISION_CURTAIN = {
  /** the section's name (the card is the tab panel: the case on show describes it) */
  name: "Claude, connected to Pancake, at work on your data",
  /** the tabs under the card */
  tabs: "Use cases",
  your: "Your",
  /** the keyboard's Pause, after the tabs (the window moves on by itself) */
  pause: "Pause the window",
  handle: "Resize Claude and Pancake",
  /* Claude's own chrome, the Claude scene's words (lp-demo-data.ts) */
  greeting: "Let’s flip some pancakes",
  placeholder: "How can I help you today?",
  connector: "Pancake",
  model: "Opus 5.5",
  reply: "Reply to Claude…",
} as const;

export const VISION_CASES: readonly VisionCase[] = [
  /* 2026-12-14: the TAM first (a past buyer's new job, the brief built from the last
     conversation), then signups, then target accounts. The same day (founder: "formule un
     prompt a gauche qui inspire plus de la long running task que du back and forth"): each case opens on ONE standing order, the kind a team gives its
     agent once, and Claude carries it out by itself as the data moves. Nothing more is asked: its
     lines say what it found and what it does next, never a question back. What the warehouse does
     on its own (signals in, duplicates merged, people moved) stays Pancake's, on the tables. A
     seat-usage story took the third tab that day and came off the same evening (founder: "I dont
     like the new copies like 'Which customers are running out of seats?'"): the third tab is the
     target accounts of 2026-12-08 again, told as a standing order. */
  {
    id: "tam",
    pill: "TAM",
    label: "In this example, Claude is told once to watch your market for past buyers. Pancake links a new executive at Ramp to a previous purchase at Notion. Claude briefs the owners of five accounts by itself. Pancake matches seven people to their accounts in HubSpot.",
    thread: [
      { id: "ask1", ask: "Watch our market. When someone who bought from us joins an account in our ICP, brief its owner and add them to HubSpot." },
      { id: "filter", tool: "Check account history", doing: "Matching…", count: 86, done: "accounts" },
      { id: "hubspot", tool: "Match new hires", name: "Past buyers", doing: "Matching…", done: "Matched", run: true },
      { id: "say1", say: "I’m watching 86 accounts in your ICP for people who bought from you." },
      { id: "ping", tool: "New signal", name: "Ramp", done: "new VP Sales" },
      { id: "say2", say: "Ramp’s new VP of Sales bought from you at Notion. Four more accounts have a past buyer, so I’m briefing all five owners." },
      { id: "run", tool: "Prepare briefs", name: "5 accounts", doing: "Preparing…", done: "Ready", run: true },
      { id: "say3", say: "Each brief includes the last conversation and what changed since then." },
      { id: "signup", tool: "New signup", name: "Linear", done: "VP Engineering" },
      { id: "say4", say: "Linear’s VP of Engineering signed up after asking about pricing. Briefing that owner too." },
      { id: "say5", say: "Seven people now match an account in HubSpot. I’ll keep watching your market." },
    ],
    filter: {
      idle: "Filter",
      column: "signal",
      test: "is not",
      value: "NULL",
      all: "4,812 rows",
      some: ["86 rows", "83 rows", "85 rows"],
    },
    sort: { column: "fit", dir: "desc" },
    sorts: { people: { column: "moved", dir: "desc" }, signals: { column: "at", dir: "desc" } },
  },
  {
    id: "signups",
    pill: "signups",
    label: "In this example, Claude is told once to score every signup against your sales criteria. Duplicate signups merge in Pancake. Plaid’s VP of Engineering adds four teammates. Claude routes nine qualified people to sales in your CRM by itself.",
    thread: [
      { id: "ask1", ask: "Watch our signups. Score each one against our sales criteria and route anyone at 90 or higher to their account owner." },
      { id: "filter", tool: "Check signups", doing: "Scoring…", count: 10, done: "signups" },
      { id: "say1", say: "10 of 412 signups score at least 90. I’m checking what each one did in the product." },
      { id: "ping", tool: "New activity", name: "Plaid", done: "4 teammates added" },
      { id: "say2", say: "Plaid’s VP of Engineering signed up twice, then added four teammates. I’m routing Plaid to sales." },
      { id: "run", tool: "Run Play", name: "9 signups", doing: "Routing…", done: "Active", run: true },
      { id: "say3", say: "With duplicates merged and new activity in, nine people qualify." },
      { id: "say4", say: "All nine are in your CRM with their owners. I’ll route new signups as they come in." },
    ],
    filter: {
      idle: "Filter",
      column: "pql",
      test: ">=",
      value: "90",
      all: "412 rows",
      some: ["10 rows", "8 rows", "9 rows"],
    },
    sort: { column: "pql", dir: "desc", before: { column: "signed_up", dir: "desc" } },
    sorts: { events: { column: "at", dir: "desc" } },
  },
  {
    id: "accounts",
    pill: "target accounts",
    label: "In this example, Claude is told once to watch your target accounts. Every signal lands on its account: visits to your website, a new executive, funding, hiring. Datadog hires a new CMO and comes back to your pricing page. Claude starts sequences for the buying committees of five accounts by itself, each fitted to its latest signal. Pancake adds 22 people from those committees to your CRM.",
    thread: [
      { id: "ask1", ask: "Watch our target accounts. When one gets three signals or more in a week, start a sequence for its buying committee." },
      { id: "filter", tool: "Filter accounts", doing: "Filtering…", count: 4, done: "accounts" },
      { id: "say1", say: "4 of your 20 accounts have three signals or more this week." },
      { id: "ping", tool: "New signals", name: "Datadog", done: "new CMO" },
      { id: "say2", say: "Datadog just hired a new CMO and is back on your pricing page. Starting a sequence for its buying committee, and for the other four." },
      { id: "run", tool: "Run Plays", name: "5 accounts", doing: "Starting…", done: "Active", run: true },
      { id: "say3", say: "Five sequences are running, each fitted to its latest signal." },
      { id: "say4", say: "Your CRM has 22 new contacts from their buying committees. I’ll keep watching your accounts." },
    ],
    /* The accounts are ranked by the week's signals all along. The count: the four with three or
       more, then one more when Datadog's land. `all` is the accounts table's own count */
    filter: {
      idle: "Filter",
      column: "signals",
      test: ">=",
      value: "3",
      all: "20 rows",
      some: ["4 rows", "4 rows", "5 rows"],
    },
    sort: { column: "signals", dir: "desc" },
    sorts: { signals: { column: "at", dir: "desc" } },
  },
];

/** what Pancake is, in the founder's line: the statement that opens the dark band. It was the
 *  why-now pair "Revenue is now an engineering job run by non-engineers. / Pancake does the
 *  engineering." until the founder replaced it (2026-11-09, later the same night). One string per line. */
export const VISION_STATEMENT: readonly string[] = ["Unified context and data layer for the best revenue teams."];

export type VisionTone = "yellow" | "purple" | "pink";

/* ── the 1-2-3 (2026-11-11, the landing page meeting): the four table rows and the three steps of
   today's product became ONE section on the designer's step cards. "1-2-3 steps to replace the
   current table layout": 1. connect your sources (their logos, not a table), 2. "connect the dots
   with market signals" (not "external data"; category labels, each with its best-known logo),
   3. next best action, "find who to contact and when". The founder, on the first take of 3 (Claude
   coming to you with an insight): "le 3/ doit vraiment tourner autour du brain qui recommande le
   next best play", then "for brain reuse the components we had initially from the designer". So 3
   is the designer's Brain (the graph of the step card "Watch it get better", in the pose it took
   beside its leads): an account reaches it, it pings and grows, and the next best Play comes up
   beside it, with who, when and why.
   The statement above them is the section's title. Drawn by LpVisionSteps.tsx; the three
   pictures: LpVisionStepMocks.tsx, lp-vision-step-timelines.ts.
   Since 2026-11-12 the page shows these three as toy pictures, in the kitchen's look (t1, t2, t3:
   LpToySteps.tsx, lp-toy-step-timelines.ts, their own words in lp-toy-data.ts): the same sources
   and tables, the same signals and account, the Brain as the app draws it. ── */

/** v1, v2, v3: the flat pictures of 2026-11-11 (LpVisionStepMocks.tsx). t1, t2, t3: the toy
    pictures of 2026-11-12 (LpToySteps.tsx), in the kitchen's look. A step shows the one it names:
    to go back to a flat picture, change its `variant` here, nothing else. */
export type VisionFlatVariant = "v1" | "v2" | "v3";
export type VisionToyVariant = "t1" | "t2" | "t3";
export type VisionStepVariant = VisionFlatVariant | VisionToyVariant;

export const VISION_STEPS: readonly { num: "01" | "02" | "03"; variant: VisionStepVariant; title: string; body: string; alt: string }[] = [
  {
    num: "01",
    variant: "t1",
    // "\n" = the desktop line break (white-space: pre-line), as the steps before these
    title: "Connect your sources.\nPancake builds the tables.",
    body: "Pancake builds connectors for your CRM, events, product and website, then matches records into unified tables of companies and people.",
    // the flat picture's (v1), retells VSTEP_SOURCES and VSTEP_TABLES: keep in sync. A toy
    // picture has its own (lp-toy-data.ts TOY_STEP_ALT)
    alt: "Animation: four sources connect one after the other: HubSpot for the CRM, Luma for events, PostHog for the product, Google Analytics for the website. Their lines join into Pancake, which fills two tables: companies, 4,812 rows, and people, 12,960 rows.",
  },
  {
    num: "02",
    variant: "t2",
    title: "Connect the dots\nwith market signals.",
    body: "Pancake watches funding, hiring, tech stack, reviews and web traffic across 50+ data providers. Each signal lands on its account, sourced and dated.",
    // retells VSTEP_SIGNALS and VSTEP_ACCOUNT: keep in sync
    alt: "Animation: six kinds of market signal, each beside a well-known source: funding, hiring, tech stack, team, reviews and web traffic. Four of them land as dots on one account, Ramp, a fintech with a lost deal: hiring SDRs, a new VP Sales, new funding, visits up. A line connects the dots.",
  },
  {
    num: "03",
    variant: "t3",
    title: "Your Brain recommends\nthe next best Play.",
    // founder 2026-11-12: the Brain learns from every run (the deck's "learns from every run")
    body: "It knows your ICP and learns from every run. When signals cross on an account, it tells your agent who to contact, when, and which Play to run.",
    // retells VSTEP_BRAIN: keep in sync
    alt: "Animation: beside your Brain, a graph of coloured branches around a dark centre, an account comes up: Ramp, a fintech with a lost deal, now hiring SDRs. A ping runs through the Brain and it grows new branches. Then the next best Play appears, Reach back out. Who: the Head of Sales. When: today at 10:00. Why: a lost deal, now hiring.",
  },
];

/** 01: your own sources, each a kind and the mark of a tool that holds it (the vendor's own mark,
 *  unmodified), and the two tables Pancake fills from them (the hero's own counts) */
export const VSTEP_SOURCES = [
  { id: "crm", label: "CRM", logo: "/lp/vendor-logos/hubspot.svg" },
  { id: "events", label: "Events", logo: "/lp/vendor-logos/luma.svg" },
  { id: "product", label: "Product", logo: "/lp/vendor-logos/posthog.svg" },
  { id: "website", label: "Website", logo: "/lp/vendor-logos/google-analytics.svg" },
] as const;
export const VSTEP_TABLES = [
  { name: "companies", rows: 4812 },
  { name: "people", rows: 12960 },
] as const;

/** 02: the kinds of market signal, the category first and its best-known source's mark beside it
 *  (founder 2026-11-11: "Categories with best known logo next to it"). `dot` = what that kind
 *  says of the account below, and where its dot lands on the stage (px); a kind without one
 *  stays quiet. The dots are joined in the order they land, and they climb: each one's words sit
 *  over it, clear of the line that leaves it. */
export type VisionSignalTone = "green" | "purple" | "blue" | "yellow" | "pink" | "orange";
export const VSTEP_SIGNALS: readonly { id: string; label: string; logo: string; tone: VisionSignalTone; dot?: { text: string; x: number; y: number; order: number } }[] = [
  { id: "funding", label: "Funding", logo: "/lp/signal-logos/crunchbase.svg", tone: "green", dot: { text: "new funding", x: 280, y: 296, order: 3 } },
  { id: "hiring", label: "Hiring", logo: "/lp/signal-logos/indeed.svg", tone: "purple", dot: { text: "hiring SDRs", x: 84, y: 346, order: 1 } },
  { id: "tech", label: "Tech stack", logo: "/lp/story-sources/wappalyzer.svg", tone: "blue" },
  { id: "team", label: "Team", logo: "/lp/signal-logos/apollo.svg", tone: "yellow", dot: { text: "new VP Sales", x: 182, y: 322, order: 2 } },
  { id: "reviews", label: "Reviews", logo: "/lp/signal-logos/g2.svg", tone: "pink" },
  { id: "traffic", label: "Web traffic", logo: "/lp/signal-logos/similarweb.svg", tone: "orange", dot: { text: "visits up", x: 378, y: 266, order: 4 } },
];
/** the account the dots land on: what you already know of it comes from your own data */
/** the company by its name, its industry beside it (founder, 2026-11-12: "what does it mean to put
 *  categories in the name of companies? put hot companies instead"): the hero window's own account */
export const VSTEP_ACCOUNT = { name: "Ramp", size: "Fintech", own: "lost deal" } as const;

/** 03: the Brain, the context layer, as the designer drew it (lp-step-data.ts s1Graph): the
 *  account and what crossed on it come up beside it, it pings and grows, and the next best Play
 *  comes up under the account. The account and its Play are the hero's own first row
 *  (lp-vision-tables.ts DB_HERO row "fi", Ramp). */
export const VSTEP_BRAIN = {
  brain: "Your Brain",
  account: { name: "Ramp", facts: "Lost deal · hiring SDRs" },
  play: {
    kicker: "Next best Play",
    name: "Reach back out",
    rows: [
      { k: "Who", v: "Head of Sales" },
      { k: "When", v: "Today, 10:00" },
      { k: "Why", v: "Lost deal, now hiring" },
    ],
  },
} as const;

/** the bottle (LpBanner, the designer's animation kept): the meeting's message, "you have tons
 *  of data but use a fraction", as the two lines on either side of the neck. Each line as its
 *  two halves (the break). */
export const VISION_BOTTLE = {
  left: ["You have", "tons of data."],
  // founder, 2026-11-12: "comment rendre 'You use a fraction.' un poil plus revenue oriented"
  right: ["A fraction", "drives revenue."],
} as const;

/** The clouds: "What your agent can do with Pancake" (the meeting: keep the clouds section,
 *  reframe it, four features: the agent-first layer, the lead journey, entity resolution, data
 *  that is proactive and context that improves itself). The designer's deep dive (LpDive) with
 *  four of its stories; `story` is the story's id in the dive's registry (lp-dive-stages.ts). */
export const VISION_FEATURES: {
  title: string;
  /** the line under the title: the Brain's benchmark, said as its public paper says it (a
      synthetic decision score, same model, general vs specialised company context; github
      get-pancake/marketing-memory-benchmark), and the link to it */
  lede: { text: string; link: { label: string; href: string } };
  /* t-engine, t-journey, t-merge, t-ping: the toy pictures of 2026-11-12, in the kitchen's look
     (LpToyStories.tsx). The pictures they replace stay in the registry: to go back to one,
     name it here ("mcp", "p-history", "p-dedup", "ping"), nothing else. */
  items: readonly {
    story: "mcp" | "p-history" | "p-dedup" | "ping" | "t-engine" | "t-journey" | "t-merge" | "t-ping";
    title: string;
    body: string;
    /** a link under the body while the item is open (founder 2026-11-12) */
    more?: { href: string; label: string; name: string };
  }[];
} = {
  title: "What your agent can do with Pancake",
  // founder 2026-11-12, after the deck's slide 6, his own wording ("pour simplifier"): the paper's
  // decision score, never "right answers" or "a wiki"
  lede: {
    text: "Our context scored 88%, versus 48% for general context.",
    link: { label: "Read the paper", href: "https://github.com/get-pancake/marketing-memory-benchmark" },
  },
  /* The third title says "records", not "emails": its picture shows a work email, a personal
     email and a profile with no email (founder, 2026-11-12).
     Each title answers the section's question (founder, 2026-11-12: "make sure each line answers
     more to the question 'What your agent can do with Pancake'", so that a reader thinks "Pancake
     is what I need for my revenue engineering"): your agent can … */
  items: [
    {
      story: "t-engine",
      // the founder, 2026-11-11: "Run everything from Claude (not your agent)"
      title: "Run your revenue engine\nfrom Claude",
      // the vision's next step (the data room: agents write, test and deploy Plays), founder
      // 2026-11-12
      body: "One install in Claude, Claude Code, ChatGPT or Codex. Your agent queries every table, then writes, tests and deploys Plays with 130+ tools.",
      more: { href: "/claude", label: "Connect Claude", name: "Connect Pancake to Claude" },
    },
    {
      story: "t-journey",
      title: "Remember every touch\nwith every buyer",
      body: "Pancake keeps every event, signup, pricing question and reply with its date. Your agent picks up where the relationship left off.",
    },
    {
      story: "t-merge",
      title: "See one buyer\nbehind three records",
      body: "The same person is at your event, in your product and on a social profile. Pancake keeps one record, so nobody is pitched twice.",
    },
    // its picture is your agent texting you first (lp-story-ping-data.ts), the founder's ask in
    // place of the context story's schema
    {
      story: "t-ping",
      title: "Bring you the next deal\nbefore you ask",
      body: "Pancake learns from every reply and every deal. Your agent spots new signups matching your ICP, texts you first, and builds the list.",
      more: { href: "/plays", label: "Explore Plays", name: "Explore example Plays" },
    },
  ],
};

/** the close */
export const VISION_CLOSE = {
  // founder 2026-11-12: context AND data, as the page's own line says ("Unified context and data
  // layer for the best revenue teams.")
  title: "The context and data layer every revenue agent runs on.",
  // 2026-12-01 (founders): new customers start with a demo; was "Start free. Your agent is one
  // sign-in away."
  body: "Book a demo. We set it up with you.",
} as const;

/** Pricing, back on the page (the meeting, 2026-11-11), as two plans. The starter is the site's
 *  own plan and card (LpPricing): its first line was "Built to land 2 to 3 customers a month.",
 *  "less transactional" now, the founder's pick. The full plan is described and has no price
 *  (his call): it is a conversation. */
export const VISION_PLANS = {
  starter: [
    // \u00a0 keeps the last two words together when a narrow phone wraps the line (LpPricing)
    "Your tables of companies and people, built for\u00a0you.",
    `${formatCredits(BASE_LEVEL.credits)} credits a month. Every lead checked against your\u00a0ICP.`,
    "Slow month? Unused credits roll\u00a0over.",
    "Try any idea. Building a Play is\u00a0free.",
    "A personal message for each lead, in your\u00a0voice.",
  ],
  full: {
    title: "Need your own data warehouse?",
    // founder 2026-11-12: "The full plan" read as jargon; say what it adds
    body: "Custom connectors for your CRM, product and events, custom signals, and one warehouse you can query yourself.",
    cta: "Talk to sales",
  },
} as const;
