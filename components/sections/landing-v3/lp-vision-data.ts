/** Homepage copy. The warehouse holds account history. The Brain holds
 * the team's rules. A Play refreshes a View on the team's schedule.
 * Keep example rows and status changes in lp-vision-tables.ts in sync. */
import { BASE_LEVEL, formatCredits } from "@/lib/pricing";

/** The animated examples share a draggable divider. The user asks a question in
 * Claude and inspects the supporting records in Pancake. Line IDs are timing
 * hooks shared with lp-vision-curtain-timeline.ts, including legacy tool IDs. */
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
  caption: string;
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
  greeting: "Which accounts need attention?",
  placeholder: "How can I help you today?",
  connector: "Pancake",
  model: "Opus 5.5",
  reply: "Reply to Claude…",
  /* the tables' status line: this word, then what the table last did (each case's story) */
  live: "Live",
} as const;

export const VISION_CASES: readonly VisionCase[] = [
  {
    id: "accounts",
    pill: "customers",
    caption: "Datadog added three users, taking it from 46 to 49 of 50 seats. It now meets your 95% rule.",
    label: "Claude checks plan limits against product activity for 20 customers. Three new users take Datadog from 46 to 49 seats. Five accounts now use at least 95% of their seats. The team saves a View showing remaining seats.",
    thread: [
      { id: "ask1", ask: "Which customers are using at least 95% of their seats?" },
      { id: "filter", tool: "Check plan limits", doing: "Matching…", count: 4, done: "customers" },
      { id: "say1", say: "Four of your 20 customers are close to their limit." },
      { id: "ping", tool: "Product activity", name: "Datadog", done: "3 more users" },
      { id: "say2", say: "Datadog went from 46 to 49 seats on a 50-seat plan. Save this View for your team?" },
      { id: "ask2", ask: "Yes. Show how many seats each customer has left." },
      { id: "run", tool: "Save View", name: "Seat usage", doing: "Saving…", done: "Saved", run: true },
      { id: "say3", say: "Five customers now meet your 95% rule. Datadog has one seat left." },
      { id: "say4", say: "Your team can open the same View in Pancake." },
    ],
    filter: {
      idle: "Filter",
      column: "seat_pct",
      test: ">=",
      value: "95",
      all: "20 rows",
      some: ["4 rows", "4 rows", "5 rows"],
    },
    sort: { column: "seat_pct", dir: "desc" },
    sorts: { signals: { column: "at", dir: "desc" } },
  },
  {
    id: "tam",
    pill: "market",
    caption: "Ramp’s new VP of Sales bought from you at Notion. Both roles belong to one person.",
    label: "In this example, Claude looks for changes across your market. Pancake links a new executive to a previous purchase at another company. Claude prepares five account briefs. Pancake matches seven people to their accounts.",
    thread: [
      { id: "ask1", ask: "Which companies in our market hired someone who bought from us before?" },
      { id: "filter", tool: "Check account history", doing: "Matching…", count: 86, done: "accounts" },
      { id: "hubspot", tool: "Match new hires", name: "Past buyers", doing: "Matching…", done: "Matched", run: true },
      { id: "say1", say: "I checked new hires against your deal history." },
      { id: "ping", tool: "New signal", name: "Ramp", done: "new VP Sales" },
      { id: "say2", say: "Ramp paused the deal over timing. Their new VP of Sales bought from you at Notion. Brief the owner?" },
      { id: "ask2", ask: "Yes. Include our last conversation. Do the same for the other four accounts." },
      { id: "run", tool: "Prepare briefs", name: "5 accounts", doing: "Preparing…", done: "Ready", run: true },
      { id: "say3", say: "Each brief includes the last conversation and what changed since then." },
      { id: "signup", tool: "New signup", name: "Linear", done: "VP Engineering" },
      { id: "say4", say: "Linear’s VP of Engineering signed up after asking about pricing." },
      { id: "say5", say: "Seven people now match an account, including Ramp’s new VP." },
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
    caption: "One buyer at Plaid signed up twice, then added four teammates. The team sees one record.",
    label: "Claude uses your qualification rules to rank signups by product activity and company fit. Duplicate signups merge. Plaid’s VP of Engineering adds four teammates. The sales team gets nine qualified contacts in its CRM.",
    thread: [
      { id: "ask1", ask: "Flag signups that meet our sales criteria. Show me what they did in the product." },
      { id: "filter", tool: "Check signups", doing: "Scoring…", count: 10, done: "signups" },
      { id: "say1", say: "10 of 412 signups scored at least 90. I’m matching duplicate accounts." },
      { id: "ping", tool: "New activity", name: "Plaid", done: "4 teammates added" },
      { id: "say2", say: "Plaid’s VP of Engineering signed up twice, then added four teammates. Route this to sales?" },
      { id: "ask2", ask: "Yes. Keep routing signups that score 90 or higher." },
      { id: "run", tool: "Run Play", name: "9 signups", doing: "Routing…", done: "Active", run: true },
      { id: "say3", say: "After matching duplicates and checking new activity, nine people qualify." },
      { id: "say4", say: "All nine are in your CRM. Plaid is with the account owner." },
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
];

export const VISION_STATEMENT: readonly string[] = ["Which customers are running out of seats?"];

export type VisionTone = "yellow" | "purple" | "pink";

/** The three illustrated steps follow the customer example. Keep both
 * the animated cards and their accessible descriptions in sync. */
export type VisionFlatVariant = "v1" | "v2" | "v3";
export type VisionToyVariant = "t1" | "t2" | "t3";
export type VisionStepVariant = VisionFlatVariant | VisionToyVariant;

export const VISION_STEPS: readonly { num: "01" | "02" | "03"; variant: VisionStepVariant; title: string; body: string; alt: string }[] = [
  {
    num: "01",
    variant: "t1",
    title: "Start with the tools\nyou already use.",
    body: "Your CRM knows who bought the plan. Your product knows who uses it. Pancake links people, companies and activity in one account history.",
    alt: "HubSpot, Luma, PostHog and Google Analytics feed two linked tables of companies and people.",
  },
  {
    num: "02",
    variant: "t2",
    title: "See what changed\noutside your CRM.",
    body: "Billing shows a 50-seat plan. Product usage shows 49 active users. Add market signals like job openings to see if the team is still growing.",
    alt: "Hiring, a new VP of Sales, funding and web traffic appear together on one example account.",
  },
  {
    num: "03",
    variant: "t3",
    title: "Set the rule once\nfor your team.",
    body: "Your Brain holds the rules you choose. Save a View of customers using at least 95% of their seats. Your team and its agents can check the records behind each match.",
    alt: "The team’s rules turn plan limits and product usage into a saved View of accounts running low on seats.",
  },
];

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
export const VSTEP_ACCOUNT = { name: "Datadog", size: "Software", own: "49 of 50 seats" } as const;

/** 03: the Brain, the context layer, as the designer drew it (lp-step-data.ts s1Graph): the
 *  account and what crossed on it come up beside it, it pings and grows, and the next best Play
 *  comes up under the account. The account and its Play are the hero's own first row
 *  (lp-vision-tables.ts DB_HERO row "fi", Ramp). */
export const VSTEP_BRAIN = {
  brain: "Your Brain",
  account: { name: "Datadog", facts: "49 of 50 seats" },
  play: {
    kicker: "Saved View",
    name: "Seat usage",
    rows: [
      { k: "Plan", v: "50 seats" },
      { k: "Used", v: "49 seats" },
      { k: "Why", v: "3 new users" },
    ],
  },
} as const;

/** the bottle (LpBanner, the designer's animation kept): the meeting's message, "you have tons
 *  of data but use a fraction", as the two lines on either side of the neck. Each line as its
 *  two halves (the break). */
export const VISION_BOTTLE = {
  left: ["Your data.", "Your rules."],
  // founder, 2026-11-12: "comment rendre 'You use a fraction.' un poil plus revenue oriented"
  right: ["One shared", "view."],
} as const;

/** The clouds: "Ask once. Keep the answer up to date." (the meeting: keep the clouds section,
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
  title: "Ask once. Keep the answer up to date.",
  lede: {
    text: "A Play refreshes your View on your schedule and shows what changed. Your team decides what to do next.",
    link: { label: "See examples", href: "/plays" },
  },
  /* The third title says "records", not "emails": its picture shows a work email, a personal
     email and a profile with no email (founder, 2026-11-12).
     Each title answers the section's question (founder, 2026-11-12: "make sure each line answers
     more to the question 'Ask once. Keep the answer up to date.'", so that a reader thinks "Pancake
     is what I need for my revenue engineering"): your agent can … */
  items: [
    {
      story: "t-engine",
      // the founder, 2026-11-11: "Run everything from Claude (not your agent)"
      title: "Ask your agent about\nany account",
      // the vision's next step (the data room: agents write, test and deploy Plays), founder
      // 2026-11-12
      body: "Connect Claude, ChatGPT or Codex through MCP. Ask how many seats a customer has left. Your agent uses the same records and rules as your team.",
      more: { href: "/claude", label: "Connect Claude", name: "Connect Pancake to Claude" },
    },
    {
      story: "t-journey",
      title: "Pick up where the last\nconversation ended",
      body: "See the event that started the conversation, the signup that followed and the last pricing question. Each has a date, so the next rep can pick up the thread.",
    },
    {
      story: "t-merge",
      title: "See one buyer\nbehind three records",
      body: "A personal email at an event, a work email at signup and a public profile can belong to one buyer. Pancake links the records and keeps the history.",
    },
    // its picture is your agent texting you first (lp-story-ping-data.ts), the founder's ask in
    // place of the context story's schema
    {
      story: "t-ping",
      title: "Flag the signups\nthat fit your criteria",
      body: "Tell your agent which roles and product actions matter. When signups match, it can alert your team and prepare the list for review.",
      more: { href: "/plays", label: "Explore Plays", name: "Explore example Plays" },
    },
  ],
};

/** the close */
export const VISION_CLOSE = {
  title: "What would you ask your data?",
  body: "Bring one question to the demo. We’ll show you the records behind the answer and how to keep it current.",
} as const;

/** Pricing, back on the page (the meeting, 2026-11-11), as two plans. The starter is the site's
 *  own plan and card (LpPricing): its first line was "Built to land 2 to 3 customers a month.",
 *  "less transactional" now, the founder's pick. The full plan is described and has no price
 *  (his call): it is a conversation. */
export const VISION_PLANS = {
  starter: [
    // \u00a0 keeps the last two words together when a narrow phone wraps the line (LpPricing)
    "One history for each\u00a0account.",
    `${formatCredits(BASE_LEVEL.credits)} research credits per\u00a0month.`,
    "Slow month? Unused credits roll\u00a0over.",
    "Build and test Plays for\u00a0free.",
    "Connect your agents through\u00a0MCP.",
  ],
  full: {
    title: "Need custom data sources?",
    // founder 2026-11-12: "The full plan" read as jargon; say what it adds
    body: "Talk to us about custom connectors, your own market signals and direct access to query your warehouse.",
    cta: "Talk to sales",
  },
} as const;
