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

/* The hero is the designer's (LpHero): its H1, "Infrastructure powering your revenue factory", is
   in LpAudienceHeadline.tsx, and its lede is SITE_DESCRIPTION (lib/copy.ts: it is also the page's
   description). */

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
 * (lp-vision-tables.ts), Claude is asked the team's own question and narrows the view, the data
 * brings the account that stops you and Claude says so unasked, it is told to act and the Plays
 * go live, and what they bring goes to the team's CRM. VISION_CURTAIN is the window's own chrome, the same in all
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
  /* the tables' status line: this word, then what the table last did (each case's story) */
  live: "Live",
} as const;

export const VISION_CASES: readonly VisionCase[] = [
  /* THE TAM (2026-11-11, reworked 2026-11-12; the window's only story until 2026-12-08). The
     founder, on what plays: "plus de dynamisme: filtrage, ajout de colonne, merge de rows", "on
     doit vraiment se dire waouh, un data model underneath mon Claude", "prends un pattern humain
     … et mets du oh shit moment dedans"; then, on a take where five commands each moved the table
     once: "tu fais des commandes one shot qui touchent à la base, il faut qu'on retrouve un côté
     plus autonome et dynamique où la base vit seule". And on what is asked (a take asked for the
     lost deals: "super passive, no go"): "je veux plus être sur quels accounts on veut work on, et
     tous les dérivés".
     So the table lives by itself (lp-vision-tables.ts DB_HERO: signals land, the Brain rescores,
     rows change rank, duplicates merge) and Claude steps in twice. First a standing order, not a
     question (2026-12-08; it was "Which accounts should we work on now?"): keep the TAM fresh
     with new signals every day, and send the hot accounts to HubSpot. What pays is what acts on
     the data, so the take opens on a workflow, not a query. The view narrows to the ones that
     have a signal, and a workflow sends them to HubSpot on the schedule asked (the visitor's
     own: Pancake never states a frequency of its own). Then the table
     itself brings the line that stops you: an account you lost hired the buyer of an account you
     won. Claude says so unasked, and the second thing typed is an order for it and for the
     follow-ups you owe. From there Plays go live on their own, and the people they reach go to
     HubSpot as new contacts (an export adds records and never changes one already there). */
  {
    id: "tam",
    pill: "TAM",
    label:
      "Pancake’s tables work by themselves: batches of signals land, accounts are rescored and the table re-sorts, duplicates merge, people change jobs. Beside them, Claude, connected to Pancake, is asked to keep the TAM fresh with new signals every day and send the hot accounts to HubSpot: it narrows the companies table to the 86 that have a signal and schedules their send to HubSpot. When Ramp’s new VP Sales turns out to be the buyer you had at Notion, Claude says so unasked, then runs a Play for Ramp and a HeyReach sequence for the four accounts you owe a follow-up, each one fitted to its last touch, and flags a new signup at Linear. Ramp replies, and HubSpot gets seven new contacts.",
    thread: [
      { id: "ask1", ask: "Keep my TAM fresh with new signals every day, and send the hot accounts to HubSpot." },
      { id: "filter", tool: "Filter companies", doing: "Filtering…", count: 86, done: "accounts" },
      // the order stands: a workflow sends the view to HubSpot on the schedule asked (a call that
      // acts: back, it is live)
      { id: "hubspot", tool: "Send to HubSpot", name: "Hot accounts", doing: "Scheduling…", done: "Every day", run: true },
      { id: "say1", say: "Done. Your TAM gets its new signals every day, and the hot accounts go to HubSpot." },
      // Pancake brings it, Claude says it: nobody asked. Ramp and Notion are rows of the tables
      // (DB_HERO, DB_PEOPLE): the companies are named, never their industry (founder, 2026-11-12)
      { id: "ping", tool: "New signal", name: "Ramp", done: "new VP Sales" },
      { id: "say2", say: "Ramp hired the VP who bought from you at Notion. Want me to reach back out?" },
      // the follow-ups nobody tracks, sent from the tool the team already runs (founder, 2026-11-12:
      // "launch a Heyreach sequence with anyone i should follow with today", "tu peux le twist").
      // Pancake knows who is owed one; the Plays' column shows each one fitted to its last touch.
      // (‑: a hyphen no line breaks at, so "follow-up" never ends a line on "follow-")
      { id: "ask2", ask: "Yes. And launch a HeyReach sequence for everyone I owe a follow‑up." },
      { id: "run", tool: "Run Plays", name: "5 accounts", doing: "Starting…", done: "Live", run: true },
      { id: "say3", say: "Ramp hears from you today. Four follow‑ups are live in HeyReach." },
      // nothing is typed from here: the table brings the next one, Claude says it
      { id: "signup", tool: "New signup", name: "Linear", done: "VP Engineering" },
      { id: "say4", say: "New signup worth checking: a VP at Linear." },
      { id: "say5", say: "Ramp replied. Its new VP Sales is in HubSpot." },
    ],
    /* The table is ranked by fit all along (the sort). The count: the accounts that have a
       signal, then three fewer (the merge), then two more (signals land on accounts that had
       none). `all` is the companies table's own count (DB_HERO_TABS). */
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
  /* THE SIGNUPS (2026-12-08). A product-led team gets about a thousand signups a day and cannot
     call them all (the founders: "quels sont ceux qui valent le coup d'être contactés"). The
     table is the day's signups as they come in (lp-vision-tables.ts DB_SIGNUPS): each arrives
     with an email and a domain, and Pancake fills in the company, the role and the PQL score (a
     product-qualified lead's score, 0 to 100) from who they are and what they do in the product.
     Claude is asked which are worth a call: the ten that score 90 or more. Two of them are one
     person who signed up twice, with a personal email and a work one: they merge. Then the
     product's own events bring the one that stops you: Plaid's VP Engineering adds four
     teammates. Told to act on every signup that scores 90 or more, Claude gives each one its next
     step (a demo, an onboarding call, an AE, the team plan), and the CRM gets the leads. */
  {
    id: "signups",
    pill: "signups",
    label:
      "Your signups, about a thousand a day, in Pancake’s tables: each one comes in with an email, and Pancake fills in the company, the role and a PQL score from what they do in your product. Beside them, Claude, connected to Pancake, is asked which of today’s signups are worth a call, and the table narrows to the ten that score 90 or more. Two of them merge: Plaid and Chime each signed up twice. When Plaid’s VP Engineering adds four teammates, Claude says so unasked, then gives every signup that scores 90 or more its next step: an AE, a demo, an onboarding call or the team plan. Your CRM gets nine new leads, and Plaid books a call.",
    thread: [
      { id: "ask1", ask: "Which of today’s signups are worth a call?" },
      { id: "filter", tool: "Filter signups", doing: "Scoring…", count: 10, done: "signups" },
      { id: "say1", say: "10 of today’s 412 signups are worth a call." },
      // the product's events bring it, Claude says it: nobody asked
      { id: "ping", tool: "New activity", name: "Plaid", done: "4 teammates added" },
      { id: "say2", say: "Plaid’s VP Engineering signed up twice, then added 4 teammates. Want an AE on it?" },
      { id: "ask2", ask: "Yes. And give every signup at 90 or more its next step." },
      { id: "run", tool: "Run Plays", name: "9 signups", doing: "Starting…", done: "Live", run: true },
      { id: "say3", say: "Done. Plaid is with an AE today, and the other eight each have their next step." },
      // the leads go to the CRM: nothing is typed, Claude says what came back
      { id: "say4", say: "Plaid booked a call for tomorrow." },
    ],
    /* The day's signups are ranked by when they signed up until Claude filters them; then by
       their score. The count: the ten that score 90 or more, two fewer once the duplicates merge,
       one more when a signup passes 90. `all` is the signups table's own count (DB_SIGNUPS_TABS) */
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
  /* THE TARGET ACCOUNTS (2026-12-08). An ABM team works about twenty accounts and wants every
     signal on each, crossed (the founders: a visit to the site or to a page, funding, a new
     marketing director, "et tu les croises"). The table is the twenty accounts
     (lp-vision-tables.ts DB_ACCOUNTS), one column a kind of signal and one the week's count.
     Claude is asked what moved this week: the four accounts with three signals or more. Then the
     signals bring the one that stops you: Datadog hired a new CMO and is back on the pricing
     page. Told to act on all five, Claude starts a sequence for each, fitted to its latest signal,
     and the people on their buying committees go to the CRM as new contacts. */
  {
    id: "accounts",
    pill: "target accounts",
    label:
      "Your target accounts, twenty of them, in Pancake’s tables: every signal on each one, visits to your website, a new executive, funding, hiring, lands in its row and the week’s count goes up. Beside them, Claude, connected to Pancake, is asked what moved on your target accounts this week, and the table narrows to the four with three signals or more. When Datadog hires a new CMO and comes back to your pricing page, Claude says so unasked, then starts a sequence for its buying committee and one for each of the other four, each fitted to its latest signal. Pancake adds the twenty-two people on their buying committees to your CRM as new contacts, and Datadog’s CMO books a meeting.",
    thread: [
      { id: "ask1", ask: "What moved on our target accounts this week?" },
      { id: "filter", tool: "Filter accounts", doing: "Filtering…", count: 4, done: "accounts" },
      { id: "say1", say: "4 of your 20 accounts have three signals or more this week." },
      // the signals bring it, Claude says it: nobody asked
      { id: "ping", tool: "New signals", name: "Datadog", done: "new CMO" },
      { id: "say2", say: "Datadog just hired a new CMO and is back on your pricing page. Want a sequence for its buying committee?" },
      { id: "ask2", ask: "Yes. And for the other four." },
      { id: "run", tool: "Run Plays", name: "5 accounts", doing: "Starting…", done: "Live", run: true },
      { id: "say3", say: "Done. Five sequences are live, each fitted to its latest signal." },
      { id: "say4", say: "Datadog’s CMO replied. Meeting booked for Thursday." },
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
