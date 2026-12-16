import type { UseCaseMenu } from "@/components/sections/landing-v3/LpNavUseCases";

/**
 * The nine use cases: one page each, the hub, the menu of the bar and the footer all read them here.
 * Three for each way of selling. The companies and the numbers are examples. A person is named by
 * their role, never with an invented name.
 */

/** the page that lists them (app/use-cases); each one is under it */
export const USE_CASES_PATH = "/use-cases";

/**
 * Where a fact comes from: a tool (its mark), the market, or your agent. Every source and every
 * action of these pages is one the product has (its library of integrations, read on 2026-12-15):
 * in HubSpot it writes contacts, companies, deals, tasks and notes, never a list or a sequence; in
 * Slack it posts in a channel; it adds people to a lemlist sequence with their own first line.
 */
export type Source = "hubspot" | "stripe" | "posthog" | "rb2b" | "gong" | "intercom" | "lemlist" | "mailchimp" | "slack" | "market" | "agent";
/** `at`: where in the market */
export type Fact = { from: Source; text: string; at?: string };
/** a cell of the table; `[text]` is what just changed */
export type Cell = string | readonly [string];

export type UseCasePage = {
  slug: string;
  group: GroupId;
  /** in the menu, with one short line */
  name: string;
  line: string;
  title: string;
  lede: string;
  /** the picture at the top (machines.js): three accounts, what happens there, what to do next; `label`
      says it for a screen reader */
  scene: readonly { who: string; news: string; next: string }[];
  /** they are persons, and not companies */
  people?: boolean;
  label: string;
  /** what happens without it */
  today: string;
  /** what you tell your agent, once */
  prompt: string;
  when: string;
  find: { what: string; columns: readonly string[]; rows: readonly { name: string; who?: string; cells: readonly Cell[] }[]; rest: string };
  act: { what: string; where: Source; place: string; /** your agent has done them itself */ done?: boolean; items: readonly { title: string; note: string }[] };
  /** your rule, in your Brain, and how you change it: by asking */
  rule: string;
  change: string;
  /** one of them, up close */
  story: { name: string; known: readonly Fact[]; changed: readonly Fact[]; next: readonly string[] };
};

export const GROUPS = [
  { id: "product", name: "Product-led", line: "Your product tells you who to talk to." },
  { id: "sales", name: "Sales-led", line: "Your market tells you when to call." },
  { id: "account", name: "Account-based", line: "Every call, email and visit on an account, in one place." },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];

export const USE_CASE_PAGES: readonly UseCasePage[] = [
  /* ── product-led ── */
  {
    slug: "churn-alerts",
    group: "product",
    name: "Churn alerts",
    line: "See it before the renewal",
    title: "See churn before the renewal",
    lede: "Your agent spots usage that drops and champions who leave, while you can still act.",
    scene: [
      { who: "Northwind Labs", news: "usage down 64%", next: "Call the new admin" },
      { who: "Orbit Freight", news: "champion changed role", next: "Find a new champion" },
      { who: "Kestrel AI", news: "no login in 16 days", next: "Send a check-in" },
    ],
    label: "A lifebuoy turns each time usage drops or a champion leaves, and your agent says what to do.",
    today: "You learn about churn from the cancellation email.",
    prompt: "Show me who is likely to churn in my customer base, and add a task for sales in HubSpot.",
    when: "Usage drops, or a champion leaves",
    find: {
      what: "Usage down by half or champion changed, in the last 30 days",
      columns: ["Account", "Active", "Champion", "Last login"],
      rows: [
        { name: "Northwind Labs", cells: [["5, was 14"], ["Left"], "Today"] },
        { name: "Orbit Freight", cells: [["6, was 12"], ["New role"], "Yesterday"] },
        { name: "Kestrel AI", cells: [["0, was 9"], "Same", ["16 days ago"]] },
      ],
      rest: "211 other accounts, nothing new",
    },
    act: {
      what: "Create a task for the account owner",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Call the new admin", note: "Northwind Labs: usage down 64%, champion left" },
        { title: "Find a new champion", note: "Orbit Freight: champion changed role, usage down 50%" },
        { title: "Send a check-in", note: "Kestrel AI: no login in 16 days" },
      ],
    },
    rule: "For us, churn risk means usage down by half in a month.",
    change: "Only warn me for accounts above $10k a year.",
    story: {
      name: "Northwind Labs",
      known: [
        { from: "stripe", text: "Customer for two years" },
        { from: "hubspot", text: "Champion: their Head of Ops" },
        { from: "gong", text: "Asked for single sign-on in September" },
      ],
      changed: [
        { from: "posthog", text: "5 people active, was 14" },
        { from: "market", at: "Job changes", text: "Your champion left for another company" },
        { from: "posthog", text: "A new admin took over" },
      ],
      next: ["Call the new admin", "Offer to set up the team again", "Say that single sign-on is live"],
    },
  },
  {
    slug: "ambassadors",
    group: "product",
    name: "Ambassadors",
    line: "Users who talk about you",
    title: "Turn power users into ambassadors",
    lede: "Your agent spots the users who live in your product, and invites them to your ambassador program.",
    scene: [
      { who: "Ops Lead", news: "invited 6 teammates", next: "Invite to the program" },
      { who: "Founder", news: "built 21 workflows", next: "Ask to see them" },
      { who: "Growth Lead", news: "active 24 days of 30", next: "Offer early access" },
    ],
    people: true,
    label: "A megaphone lifts each time a user becomes a power user, and your agent invites them.",
    today: "Your biggest fans are in your product right now, and nobody on your team knows their names.",
    prompt: "When a user starts acting like a power user, enroll them in my ambassador sequence.",
    when: "A user becomes a power user",
    find: {
      what: "20 active days or more, 5 workflows built or more, teammates invited",
      columns: ["User", "Active days", "Workflows", "Invites"],
      rows: [
        { name: "Ops Lead", who: "Fjord Studio", cells: ["27 of 30", "14", ["6"]] },
        { name: "Founder", who: "Harborline", cells: ["29 of 30", ["21"], "8"] },
        { name: "Growth Lead", who: "Lumen Health", cells: [["24 of 30"], "9", "4"] },
      ],
      rest: "6,477 other users, below the bar",
    },
    act: {
      what: "Enroll them in the ambassador sequence",
      where: "lemlist",
      place: "lemlist sequence",
      done: true,
      items: [
        { title: "Ops Lead, enrolled", note: "First message says thanks for the 6 invites" },
        { title: "Founder, enrolled", note: "First message asks about the 21 workflows" },
        { title: "Growth Lead, enrolled", note: "First message offers early access" },
      ],
    },
    rule: "A power user is active 20 days a month and has built 5 workflows.",
    change: "Skip anyone who already gave us a quote.",
    story: {
      name: "this Ops Lead",
      known: [
        { from: "posthog", text: "Signed up alone in April" },
        { from: "stripe", text: "On the Team plan since June" },
        { from: "intercom", text: "Suggested two features this year" },
      ],
      changed: [
        { from: "posthog", text: "Active 27 days out of 30" },
        { from: "posthog", text: "Invited 6 teammates" },
        { from: "market", at: "Social posts", text: "Posted about your product" },
      ],
      next: ["Invite them to the ambassador program", "Say thanks for the 6 invites", "Ask to see one workflow"],
    },
  },
  {
    slug: "bigger-plans",
    group: "product",
    name: "Bigger plans",
    line: "Accounts that outgrew theirs",
    title: "Find who is ready for a bigger plan",
    lede: "Your agent spots small plans that grow fast inside big companies, and creates a task for sales.",
    scene: [
      { who: "Harborline", news: "invited 8 people", next: "Offer the Business plan" },
      { who: "Oakfield Group", news: "a new team joined", next: "Route to sales" },
      { who: "Pinecrest Bio", news: "raised a Series B", next: "Open the conversation" },
    ],
    label: "A building gets a floor each time a customer grows, and your agent creates the task.",
    today: "A big company starts on your smallest plan, and sales never hears about it.",
    prompt: "Find the users I should move to a higher plan based on market data, and create a task for sales.",
    when: "An account on a small plan grows",
    find: {
      what: "Growing fast on a small plan, at a company big or funded enough",
      columns: ["Account", "This week", "People", "Funding"],
      rows: [
        { name: "Harborline", who: "Starter plan", cells: [["8 invited"], "420", ["Series B"]] },
        { name: "Oakfield Group", who: "Free plan", cells: [["New team"], ["1,900"], "Public"] },
        { name: "Pinecrest Bio", who: "Starter plan", cells: [["5 invited"], "260", ["Series B"]] },
      ],
      rest: "1,927 other accounts, not there yet",
    },
    act: {
      what: "Create an upsell task for sales",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Offer the Business plan", note: "Harborline: 8 invites this week, Series B, 420 people" },
        { title: "Route to sales", note: "Oakfield Group: a new team joined, 1,900 people" },
        { title: "Open the conversation", note: "Pinecrest Bio: 5 invites this week, Series\u00a0B last month" },
      ],
    },
    rule: "We sell the Business plan to companies over 200 people.",
    change: "Leave out accounts with an open ticket.",
    story: {
      name: "Harborline",
      known: [
        { from: "stripe", text: "Starter plan since May" },
        { from: "posthog", text: "Their founder built 21 workflows" },
        { from: "gong", text: "Asked about audit logs on a call" },
      ],
      changed: [
        { from: "posthog", text: "Invited 8 people this week" },
        { from: "market", at: "Funding news", text: "Raised a Series B" },
        { from: "market", at: "Headcount", text: "420 people, up from 310" },
      ],
      next: ["Offer the Business plan", "Start with the founder, who uses it most", "Lead with audit logs, they come with it"],
    },
  },

  /* ── sales-led ── */
  {
    slug: "warm-contacts",
    group: "sales",
    name: "Warm contacts",
    line: "People who already know you",
    title: "Reach the 10 people who already know you",
    lede: "Your agent finds who liked your posts, read your pricing or came to your webinar, and puts them first on your list.",
    scene: [
      { who: "VP Sales", news: "read pricing 3 times", next: "Write to them first" },
      { who: "Marketing Ops", news: "liked 3 posts", next: "Then to Marketing Ops" },
      { who: "RevOps", news: "came to the webinar", next: "Then to RevOps" },
    ],
    people: true,
    label: "Three people; a heart comes over the one who already knows you, and your agent says who to write to.",
    today: "Reps start with strangers, while the people who read your pricing page wait.",
    prompt: "Give me the 10 contacts most likely to already know us, and add a task to write to each one in HubSpot.",
    when: "A contact shows a second sign of interest",
    find: {
      what: "Two warm signals or more in the last 30 days",
      columns: ["Contact", "Likes", "Visits", "Events, calls"],
      rows: [
        { name: "VP Sales", who: "Northwind", cells: [["2 posts"], ["Pricing ×3"], "None"] },
        { name: "Marketing Ops", who: "Lumen", cells: [["3 posts"], ["Pricing ×1"], "Call, Sept"] },
        { name: "RevOps", who: "Brightlane", cells: ["None", ["Docs ×2"], ["Webinar, Oct"]] },
      ],
      rest: "7 more, out of 4,812 contacts",
    },
    act: {
      what: "Create a task to write to each one",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Write to the VP Sales", note: "Liked 2 posts, read pricing 3 times" },
        { title: "Write to Marketing Ops", note: "Liked 3 posts, read pricing once" },
        { title: "Write to RevOps", note: "Came to the October webinar, read the docs twice" },
      ],
    },
    rule: "Two warm signals in 30 days means they know us.",
    change: "Only VPs and above.",
    story: {
      name: "this VP Sales",
      known: [
        { from: "hubspot", text: "In your CRM, never contacted" },
        { from: "posthog", text: "Used your product at another company" },
        { from: "mailchimp", text: "Clicked your launch email in May" },
      ],
      changed: [
        { from: "market", at: "Social posts", text: "Liked 2 of your posts" },
        { from: "rb2b", text: "Read your pricing 3 times" },
        { from: "market", at: "Job posts", text: "Is hiring 4 reps" },
      ],
      next: ["Write to them first", "Mention that they used you before", "Ask how the 4 hires are going"],
    },
  },
  {
    slug: "market-upsell",
    group: "sales",
    name: "Market upsell",
    line: "Customers who just raised",
    title: "Upsell when the market says it is time",
    lede: "Your agent sees when a customer raises, hires or gets a new leader, and gives the account owner a reason to call.",
    scene: [
      { who: "Altamar Bank", news: "new CRO", next: "Book an exec intro" },
      { who: "Ironbridge", news: "raised a Series C", next: "Open the conversation" },
      { who: "Bluepeak", news: "opening in London", next: "Offer the UK rollout" },
    ],
    label: "A bell rings each time a customer raises, hires or opens an office, and your agent says what to offer.",
    today: "Your customer raises a Series C, and you hear about it a month later.",
    prompt: "When a customer shows a market signal, like a funding round or a new exec, create an upsell task for the account owner.",
    when: "A customer raises, hires or gets a new leader",
    find: {
      what: "Customers with a funding round, a hiring wave or a new leader",
      columns: ["Customer", "Since", "New signal", "When"],
      rows: [
        { name: "Altamar Bank", cells: ["2024", ["New CRO"], "2 days ago"] },
        { name: "Ironbridge", cells: ["2023", ["Raised a Series C"], "Yesterday"] },
        { name: "Bluepeak", cells: ["2025", ["London office"], "Today"] },
      ],
      rest: "309 other customers, nothing new",
    },
    act: {
      what: "Create an upsell task for the owner",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Book an exec intro", note: "Altamar Bank: new CRO, 35 open sales roles" },
        { title: "Open the conversation", note: "Ironbridge: raised a Series C, 12 new roles" },
        { title: "Offer the UK rollout", note: "Bluepeak: opening a London office" },
      ],
    },
    rule: "A new CRO is a reason to call.",
    change: "Ignore rounds under $5M.",
    story: {
      name: "Altamar Bank",
      known: [
        { from: "stripe", text: "Customer since 2024" },
        { from: "hubspot", text: "Wanted all of sales on it, had no budget" },
        { from: "intercom", text: "Rates your support 5 out of 5" },
      ],
      changed: [
        { from: "market", at: "Job changes", text: "New CRO, who used you before" },
        { from: "market", at: "Job posts", text: "35 open sales roles" },
        { from: "market", at: "Company news", text: "Bought a smaller bank" },
      ],
      next: ["Ask your champion for an intro to the CRO", "Offer to onboard the 35 new hires", "Bring back the plan for all of sales"],
    },
  },
  {
    slug: "fresh-tam",
    group: "sales",
    name: "Fresh TAM",
    line: "Every change in your market",
    title: "Keep your TAM fresh, with its full history",
    lede: "Your agent updates your CRM as soon as a company in your market changes, and tells your team in Slack.",
    scene: [
      { who: "Larkfield Systems", news: "hired a VP Sales", next: "HubSpot updated" },
      { who: "Thornbury Labs", news: "raised a Series A", next: "Posted in Slack" },
      { who: "Redwater Cloud", news: "opened 9 SDR roles", next: "HubSpot updated" },
    ],
    label: "A dish turns to the company that just changed, and your agent updates your CRM.",
    today: "Your list of target accounts was right on the day you bought it.",
    prompt: "Keep my TAM fresh. When a company in it changes, update HubSpot and post it in Slack.",
    when: "A company in your market changes",
    find: {
      what: "Companies that fit your ICP and just changed",
      columns: ["Company", "What changed", "When"],
      rows: [
        { name: "Larkfield Systems", cells: [["Hired a VP Sales"], "Today"] },
        { name: "Thornbury Labs", cells: [["Raised a Series A"], "Yesterday"] },
        { name: "Redwater Cloud", cells: [["Opened 9 SDR roles"], "2 days ago"] },
      ],
      rest: "3,237 other companies, nothing new",
    },
    act: {
      what: "Update HubSpot, post it in Slack",
      where: "slack",
      place: "HubSpot and Slack",
      done: true,
      items: [
        { title: "Larkfield Systems, updated", note: "New VP Sales, posted in Slack" },
        { title: "Thornbury Labs, updated", note: "Series A, posted in Slack" },
        { title: "Redwater Cloud, updated", note: "9 open SDR roles, posted in Slack" },
      ],
    },
    rule: "Our ICP: B2B software, 50 to 500 people.",
    change: "Only tell me about VP hires and funding.",
    story: {
      name: "Larkfield Systems",
      known: [
        { from: "hubspot", text: "In your TAM since January" },
        { from: "market", at: "Funding news", text: "Raised a Series A in July" },
        { from: "market", at: "Job posts", text: "Opened 6 sales roles in October" },
      ],
      changed: [
        { from: "market", at: "Job changes", text: "Hired a VP Sales" },
        { from: "rb2b", text: "Three people on your site" },
        { from: "market", at: "Headcount", text: "180 people, up from 120" },
      ],
      next: ["Write to the new VP this month", "Lead with the 6 reps to onboard", "Follow up with the three visitors"],
    },
  },

  /* ── account-based ── */
  {
    slug: "account-story",
    group: "account",
    name: "Account story",
    line: "The full history, the next step",
    title: "The full account story, and the next step",
    lede: "Your agent pulls every call, email and visit on an account into one story, and writes down what to do next.",
    scene: [
      { who: "IT Security", news: "review open for 9 days", next: "Send the security pack" },
      { who: "Procurement", news: "viewed pricing 4 times", next: "Book an intro call" },
      { who: "VP Marketing Ops", news: "asked for a recap", next: "Share the savings recap" },
    ],
    people: true,
    label: "A book turns a page each time something happens on the account, and your agent writes the next step.",
    today: "Before a big call, someone spends an hour in five tools to find out what happened.",
    prompt: "Give me the rundown on Meridian Bank, and add the next steps as tasks in HubSpot.",
    when: "Something happens on the account",
    find: {
      what: "Everything that happened on the account, across reps and tools",
      columns: ["Contact", "What happened", "When"],
      rows: [
        { name: "VP Marketing Ops", who: "Your champion", cells: [["Asked for a recap"], "2 days ago"] },
        { name: "IT Security", who: "Runs the review", cells: [["Review still open"], "9 days ago"] },
        { name: "Procurement", who: "Never contacted", cells: [["Viewed pricing 4 times"], "This week"] },
      ],
      rest: "3 other contacts, nothing new",
    },
    act: {
      what: "Write the rundown, add the next steps",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Send the security pack", note: "To IT Security, the review is stuck" },
        { title: "Book an intro call", note: "With Procurement, never contacted" },
        { title: "Share the savings recap", note: "With your champion" },
      ],
    },
    rule: "Stuck means no move in 7 days.",
    change: "Keep it to five lines.",
    story: {
      name: "Meridian Bank",
      known: [
        { from: "gong", text: "Your champion showed it to the team in October" },
        { from: "gong", text: "Budget approved two weeks ago" },
        { from: "hubspot", text: "Two reps on it, in two regions" },
      ],
      changed: [
        { from: "hubspot", text: "Security review open for 9 days" },
        { from: "rb2b", text: "Procurement viewed pricing 4 times" },
        { from: "market", at: "Job changes", text: "New CIO since Monday" },
      ],
      next: ["Send the security pack to IT Security", "Book a first call with Procurement", "Ask your champion to introduce the new CIO"],
    },
  },
  {
    slug: "hot-accounts",
    group: "account",
    name: "Hot accounts",
    line: "Which ones are heating up",
    title: "See which accounts are heating up",
    lede: "Your agent compares each target account with its usual week, and tells your team in Slack when one gets busy.",
    scene: [
      { who: "Meridian Bank", news: "7 people active, was 1", next: "Call your champion" },
      { who: "Solara Retail", news: "published an RFP", next: "Answer the RFP" },
      { who: "Atlas Mobility", news: "4 people active, was 1", next: "Book a group demo" },
    ],
    label: "Three burners; the flame grows under the account that gets busy, and your agent tells your team.",
    today: "Seven people from one account visit in a week, and nobody notices.",
    prompt: "Tell me which target accounts are heating up, and post them in Slack.",
    when: "An account gets busier than usual",
    find: {
      what: "More active than in a usual week, or in the news",
      columns: ["Account", "Active", "Pricing", "News"],
      rows: [
        { name: "Meridian Bank", cells: [["7, was 1"], ["5 visits"], ["New CIO"]] },
        { name: "Solara Retail", cells: [["3, was 1"], ["3 visits"], ["RFP published"]] },
        { name: "Atlas Mobility", cells: [["4, was 1"], "2 visits", "None"] },
      ],
      rest: "47 other target accounts, no change",
    },
    act: {
      what: "Post it in Slack, add a task",
      where: "slack",
      place: "Slack and HubSpot",
      items: [
        { title: "Call your champion", note: "Meridian Bank: 7 people active, up from 1, new CIO" },
        { title: "Answer the RFP", note: "Solara Retail: RFP published, 3 pricing visits" },
        { title: "Book a group demo", note: "Atlas Mobility: 4 people active, up from 1" },
      ],
    },
    rule: "Hot means more people active than in a usual week.",
    change: "Count webinars too.",
    story: {
      name: "Solara Retail",
      known: [
        { from: "hubspot", text: "Chose another vendor last year" },
        { from: "gong", text: "Wanted reports by store" },
        { from: "hubspot", text: "Their contract ends in March" },
      ],
      changed: [
        { from: "market", at: "Company news", text: "Published an RFP" },
        { from: "rb2b", text: "3 visits to your pricing" },
        { from: "lemlist", text: "Their COO opened your last email" },
      ],
      next: ["Answer the RFP", "Open with reports by store", "Write to the COO directly"],
    },
  },
  {
    slug: "missing-roles",
    group: "account",
    name: "Missing roles",
    line: "Who to add to the deal",
    title: "Find who is missing from the deal",
    lede: "Your agent checks who you know in each top account, finds the person you are missing and adds them to your CRM.",
    scene: [
      { who: "Meridian Bank", news: "no buyer on the deal", next: "Add their CFO" },
      { who: "Atlas Mobility", news: "no security contact", next: "Add their CISO" },
      { who: "Solara Retail", news: "no champion", next: "Add their COO" },
    ],
    label: "A puzzle with one piece missing; your agent finds the person, and the piece comes up.",
    today: "The deal looks done, until someone you never met says no.",
    prompt: "When a key role is missing from the buying committee in a top account, find the person and add them to HubSpot.",
    when: "A key role is missing in a top account",
    find: {
      what: "Top accounts where a key role is not a contact yet",
      columns: ["Account", "Missing", "Person to add"],
      rows: [
        { name: "Meridian Bank", cells: ["Buyer", ["CFO"]] },
        { name: "Atlas Mobility", cells: ["Security", ["CISO"]] },
        { name: "Solara Retail", cells: ["Champion", ["COO"]] },
      ],
      rest: "47 other top accounts, every role covered",
    },
    act: {
      what: "Add the person to HubSpot, with a task",
      where: "hubspot",
      place: "HubSpot contacts",
      items: [
        { title: "Ask for an intro to the CFO", note: "Meridian Bank, signs the budget" },
        { title: "Send the CISO the security pack", note: "Atlas Mobility, has the last word" },
        { title: "Invite the COO to the workshop", note: "Solara Retail, liked 2 of your posts" },
      ],
    },
    rule: "Every deal needs a champion, a buyer and someone from security.",
    change: "Always look for a security contact.",
    story: {
      name: "Atlas Mobility",
      known: [
        { from: "hubspot", text: "Champion: their Head of Sales" },
        { from: "hubspot", text: "Buyer: their VP Finance" },
        { from: "gong", text: "Your champion said security has the last word" },
      ],
      changed: [
        { from: "hubspot", text: "Account moved to the contract stage" },
        { from: "agent", text: "No security contact on the deal" },
        { from: "market", at: "Job changes", text: "A new CISO since August" },
      ],
      next: ["Ask your champion for an intro to the CISO", "Send the CISO the security pack", "Move the signing date after the review"],
    },
  },
];

export const pageOf = (slug: string) => USE_CASE_PAGES.find((page) => page.slug === slug);
export const hrefOf = ({ slug }: { slug: string }) => `${USE_CASES_PATH}/${slug}`;
/** its small 3D mark */
export const markOf = ({ slug }: { slug: string }) => `/lp-scheme/piece/${slug}.webp`;
/** the groups with their pages */
export const groupsOfUseCases = () => GROUPS.map((group) => ({ ...group, pages: USE_CASE_PAGES.filter((page) => page.group === group.id) }));

/** what the bar's menu shows (LpNav) */
export const menuOfUseCases = (): UseCaseMenu => ({
  href: USE_CASES_PATH,
  groups: groupsOfUseCases().map(({ name, pages }) => ({ name, pages: pages.map((page) => ({ label: page.name, line: page.line, href: hrefOf(page), art: markOf(page) })) })),
  card: { title: "How it works", line: "One warehouse for your agents", href: "/#how-it-works", art: "/lp-scheme/still/base-1280.webp" },
});
/** and the footer's column (LpFooter) */
export const linksOfUseCases = () => USE_CASE_PAGES.map((page) => ({ label: page.name, href: hrefOf(page) }));
