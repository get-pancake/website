import type { BentoSlotId } from "@/components/sections/landing-v3/lp-bento-data";
import type { UseCaseMenu } from "@/components/sections/landing-v3/LpNavUseCases";

import { jobOf } from "../use-cases";

/**
 * The nine use cases: one page each, the hub, the menu of the bar and the footer all read them here.
 * Three for each way of selling. Their title, their picture and the parts of the warehouse they take are
 * the homepage's (../use-cases.ts): a use case has one name wherever it is shown. The companies and the
 * numbers are examples. A person is named by their role, never with an invented name.
 */

/** the page that lists them (app/use-cases); each one is under it */
export const USE_CASES_PATH = "/use-cases";

/**
 * Where a fact comes from: a tool (its mark) or the market. Every source and every action of
 * these pages is one the product has (its library of integrations, read on 2026-12-15):
 * in HubSpot it writes contacts, companies, deals, tasks and notes, never a list or a sequence; in
 * Slack it posts in a channel; it adds people to a lemlist sequence with their own first line.
 */
export type Source = "hubspot" | "stripe" | "posthog" | "rb2b" | "gong" | "intercom" | "lemlist" | "mailchimp" | "slack" | "market";
/** `at`: where in the market; `now`: it is what just changed */
export type Fact = { from: Source; text: string; at?: string; now?: true };
/** a cell of the table; `[text]` is what just changed */
export type Cell = string | readonly [string];

export type UseCasePage = {
  slug: string;
  group: GroupId;
  /** in the menu, with one short line */
  name: string;
  line: string;
  lede: string;
  /** they are persons, and not companies */
  people?: boolean;
  /** what happens without it: two lines of a heading at most */
  today: string;
  /** what you tell your agent, once */
  prompt: string;
  when: string;
  find: { what: string; columns: readonly string[]; rows: readonly { name: string; who?: string; cells: readonly Cell[] }[]; rest: string };
  act: { what: string; where: Source; place: string; /** your agent has done them itself */ done?: boolean; items: readonly { title: string; note: string }[] };
  /** your rule, in your Brain, and two ways to change it: by asking */
  rule: string;
  change: readonly [string, string];
  /** one of them, up close: why no tool alone has the answer, what each part of the warehouse knows (two
      facts for each, Board.tsx sorts them), and so what to do */
  story: { name: string; why: string; facts: readonly Fact[]; next: readonly [string, string, string] };
  /** the same warehouse for the rest of the team: what each one gets, and what they ask */
  roles: readonly { who: "SDR" | "Sales" | "Sales leader" | "Customer success" | "Marketing" | "RevOps"; gets: string; asks: string }[];
  /** the customers of the page: three cards of the homepage's testimonials, from three companies */
  proof: readonly BentoSlotId[];
};

export const GROUPS = [
  { id: "product", name: "Product-led", line: "Your product tells you who to talk to." },
  { id: "sales", name: "Sales-led", line: "Your market tells you when to call." },
  { id: "account", name: "Account-based", line: "Every call, email and visit on an account, in one place." },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];

/** a figure, a quote and a film: Vector Legal, Kinro, Praxis, or Praxis, AgentMail, Kinro */
const GTM: readonly BentoSlotId[] = ["kpiA", "quoteA", "videoLg"];
const REPLIES: readonly BentoSlotId[] = ["kpiB", "quoteB", "videoSm"];

export const USE_CASE_PAGES: readonly UseCasePage[] = [
  /* ── product-led ── */
  {
    slug: "churn-alerts",
    group: "product",
    name: "Churn alerts",
    line: "See it before it happens",
    lede: "Your agent spots usage that drops and champions who leave, while you can still act.",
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
    change: ["Only warn me for accounts above $10k a year.", "Count unanswered tickets too."],
    story: {
      name: "Northwind Labs",
      why: "Your product doesn’t see that the champion left. Your CRM doesn’t see that usage dropped. One warehouse sees both.",
      facts: [
        { from: "posthog", text: "5 people active, was 14", now: true },
        { from: "posthog", text: "A new admin took over", now: true },
        { from: "hubspot", text: "Champion: their Head of Ops" },
        { from: "gong", text: "Asked for single sign-on in September" },
        { from: "market", at: "Job changes", text: "Your champion left for another company", now: true },
        { from: "market", at: "Job posts", text: "They are hiring a new Head of Ops", now: true },
      ],
      next: ["Call the new admin", "Offer to set up the team again", "Say that single sign-on is live"],
    },
    roles: [
      { who: "Customer success", gets: "You hear about it while the customer is still there.", asks: "Which of my accounts went quiet this month, and who should I call?" },
      { who: "Sales", gets: "The champion who left is a lead at their new company.", asks: "Where did our champions go this year? Add them to HubSpot as contacts." },
      { who: "RevOps", gets: "You write the rule once, in plain words, for the whole team.", asks: "Post every account at risk in #customers, with the reason." },
    ],
    proof: GTM,
  },
  {
    slug: "ambassadors",
    group: "product",
    name: "Ambassadors",
    line: "Users who talk about you",
    lede: "Your agent spots the users who live in your product, and invites them to your ambassador program.",
    people: true,
    today: "Your biggest fans are already in your product. Nobody knows their names.",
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
    change: ["Skip anyone who already gave us a quote.", "Make it 10 workflows."],
    story: {
      name: "this Ops Lead",
      why: "Your product knows who uses it most. The market knows who talks about it. One warehouse knows it is the same person.",
      facts: [
        { from: "posthog", text: "Active 27 days out of 30" },
        { from: "posthog", text: "Invited 6 teammates", now: true },
        { from: "stripe", text: "On the Team plan since June" },
        { from: "stripe", text: "Upgraded twice this year" },
        { from: "market", at: "Social posts", text: "Posted about your product", now: true },
        { from: "market", at: "Events", text: "Speaks at two ops events this spring" },
      ],
      next: ["Invite them to the ambassador program", "Say thanks for the 6 invites", "Ask to see one workflow"],
    },
    roles: [
      { who: "Marketing", gets: "You get quotes and posts from people who mean them.", asks: "Who posted about us this month? Draft a thank you for each one." },
      { who: "Sales", gets: "You know a fan at the account before your first call.", asks: "Do we have a power user at Solara Retail?" },
      { who: "RevOps", gets: "You decide what a power user is, and change it in one sentence.", asks: "How many users would pass if I asked for 10 workflows?" },
    ],
    proof: REPLIES,
  },
  {
    slug: "bigger-plans",
    group: "product",
    name: "Bigger plans",
    line: "Accounts that outgrew theirs",
    lede: "Your agent spots small plans that grow fast inside big companies, and creates a task for sales.",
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
    change: ["Leave out accounts with an open ticket.", "Make it 100 people in France."],
    story: {
      name: "Harborline",
      why: "Your product sees the team grow. Your billing sees the small plan. The market sees the new round. One warehouse sees who is ready for more.",
      facts: [
        { from: "posthog", text: "Invited 8 people this week", now: true },
        { from: "posthog", text: "Their founder built 21 workflows" },
        { from: "stripe", text: "Starter plan since May" },
        { from: "stripe", text: "Switched to yearly in September" },
        { from: "market", at: "Funding news", text: "Raised a Series B", now: true },
        { from: "market", at: "Headcount", text: "420 people, up from 310", now: true },
      ],
      next: ["Offer the Business plan", "Start with the founder, who uses it most", "Say why now: the round and the 8 new people"],
    },
    roles: [
      { who: "Sales", gets: "You call accounts that already grew, with the reason in the task.", asks: "Which Starter accounts have more than 200 people? Add the top ten to HubSpot." },
      { who: "Customer success", gets: "You know which team to train next.", asks: "Which new teams joined this month, and what do they use?" },
      { who: "RevOps", gets: "No big company hides on a free plan any more.", asks: "Show me every free account that raised money this year." },
    ],
    proof: GTM,
  },

  /* ── sales-led ── */
  {
    slug: "warm-contacts",
    group: "sales",
    name: "Warm leads",
    line: "Everyone who shows interest",
    lede: "Your agent catches everyone who likes a post, reads your pricing or starts a trial, and tells you who to write to first.",
    people: true,
    today: "Someone reads your pricing three times, and nobody writes to them.",
    prompt: "When someone who fits our ICP likes a post, reads our pricing or starts a trial, add them to HubSpot with a task to write.",
    when: "Someone shows interest, anywhere",
    find: {
      what: "People at companies that fit, in the last 30 days",
      columns: ["Lead", "Your posts", "Your site", "Your trial"],
      rows: [
        { name: "VP Sales", who: "Northwind", cells: [["2 likes"], ["Pricing ×3"], "None"] },
        { name: "Marketing Ops", who: "Lumen", cells: [["3 likes"], ["Pricing ×1"], "None"] },
        { name: "RevOps", who: "Brightlane", cells: ["None", ["Docs ×2"], ["Started Monday"]] },
      ],
      rest: "7 more leads, out of 4,812 people",
    },
    act: {
      what: "Add them to HubSpot, with a task",
      where: "hubspot",
      place: "HubSpot tasks",
      items: [
        { title: "Write to the VP Sales", note: "Liked 2 posts, read pricing 3 times" },
        { title: "Write to Marketing Ops", note: "Liked 3 posts, read pricing once" },
        { title: "Write to RevOps", note: "Started a trial on Monday, read the docs twice" },
      ],
    },
    rule: "A lead works at a B2B company over 50 people.",
    change: ["Only VPs and above.", "Skip people sales already talks to."],
    story: {
      name: "this VP Sales",
      why: "The market sees who likes your posts. Your site sees who reads your pricing. One warehouse sees that it is the same person.",
      facts: [
        { from: "market", at: "Social posts", text: "Liked 2 of your posts", now: true },
        { from: "market", at: "Job posts", text: "Is hiring 4 reps", now: true },
        { from: "rb2b", text: "Read your pricing 3 times", now: true },
        { from: "posthog", text: "Used your product at another company" },
        { from: "hubspot", text: "In your CRM, never contacted" },
        { from: "mailchimp", text: "Clicked your launch email in May" },
      ],
      next: ["Write to them first", "Mention that they used you before", "Ask how the 4 hires are going"],
    },
    roles: [
      { who: "SDR", gets: "You write to people who already know you.", asks: "Who read our pricing this week and fits our ICP? Draft a first line for each." },
      { who: "Marketing", gets: "You see which post brought which lead.", asks: "Which post brought the most leads that fit this month?" },
      { who: "RevOps", gets: "Every lead is in HubSpot once, with where it came from.", asks: "Add every new trial from a company over 200 people, with its source." },
    ],
    proof: REPLIES,
  },
  {
    slug: "market-upsell",
    group: "sales",
    name: "Market upsell",
    line: "Customers who just raised",
    lede: "Your agent sees when a customer raises, hires or gets a new leader, and gives the account owner a reason to call.",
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
    change: ["Ignore rounds under $5M.", "A new office counts too."],
    story: {
      name: "Altamar Bank",
      why: "The market knows who just got a new leader. Your billing knows who pays you. One warehouse knows who to call first.",
      facts: [
        { from: "market", at: "Job changes", text: "New CRO, who used you before", now: true },
        { from: "market", at: "Job posts", text: "35 open sales roles", now: true },
        { from: "stripe", text: "Customer since 2024" },
        { from: "stripe", text: "On the Team plan, one team" },
        { from: "hubspot", text: "Wanted all of sales on it, had no budget" },
        { from: "intercom", text: "Rates your support 5 out of 5" },
      ],
      next: ["Ask your champion for an intro to the CRO", "Offer to onboard the 35 new hires", "Bring back the plan for all of sales"],
    },
    roles: [
      { who: "Sales", gets: "You call the week it happens, with a reason.", asks: "Which of my customers raised this quarter? Draft a note to each." },
      { who: "Customer success", gets: "You meet the new leader before they review every tool.", asks: "Who are the new leaders at my accounts, and did they use us before?" },
      { who: "RevOps", gets: "The news goes to the right owner, with a task.", asks: "When a customer opens an office abroad, create a task for its owner." },
    ],
    proof: GTM,
  },
  {
    slug: "fresh-tam",
    group: "sales",
    name: "Fresh TAM",
    line: "Every change in your market",
    lede: "Your agent updates your CRM as soon as a company in your market changes, and tells your team in Slack.",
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
      rest: "4,209 other companies, nothing new",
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
    change: ["Only tell me about VP hires and funding.", "Add Germany to our ICP."],
    story: {
      name: "Larkfield Systems",
      why: "Your CRM has the companies. The market has the news. One warehouse keeps the two together.",
      facts: [
        { from: "market", at: "Job changes", text: "Hired a VP Sales", now: true },
        { from: "market", at: "Job posts", text: "Opened 6 sales roles", now: true },
        { from: "rb2b", text: "Three people on your site", now: true },
        { from: "posthog", text: "One of them started a trial", now: true },
        { from: "hubspot", text: "In your TAM since January" },
        { from: "hubspot", text: "One contact, no deal yet" },
      ],
      next: ["Write to the new VP this month", "Lead with the 6 reps to onboard", "Follow up with the three visitors"],
    },
    roles: [
      { who: "SDR", gets: "Every company on your list still fits.", asks: "Which companies joined our TAM this month? Find the VP Sales at each." },
      { who: "Sales leader", gets: "You split the market on numbers that are true now.", asks: "How many companies fit our ICP in Germany, by headcount?" },
      { who: "RevOps", gets: "Your CRM says who got acquired, who closed and who moved.", asks: "Which accounts in HubSpot no longer fit? Add the reason as a note." },
    ],
    proof: REPLIES,
  },

  /* ── account-based ── */
  {
    slug: "account-story",
    group: "account",
    name: "Account story",
    line: "The full history, the next step",
    lede: "Your agent pulls every call, email and visit on an account into one story, and writes down what to do next.",
    people: true,
    today: "Before a big call, someone spends an hour in five tools.",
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
    change: ["Keep the rundown to five lines.", "Add the last three emails."],
    story: {
      name: "Meridian Bank",
      why: "The calls are in one tool, the visits in another, the news in a third. One warehouse has the whole story.",
      facts: [
        { from: "gong", text: "Budget approved two weeks ago" },
        { from: "hubspot", text: "Security review open for 9 days" },
        { from: "rb2b", text: "Procurement viewed pricing 4 times", now: true },
        { from: "posthog", text: "7 people active, was 1", now: true },
        { from: "market", at: "Job changes", text: "New CIO since Monday", now: true },
        { from: "market", at: "Job posts", text: "Hiring 12 people in IT" },
      ],
      next: ["Send the security pack to IT Security", "Book a first call with Procurement", "Ask your champion to introduce the new CIO"],
    },
    roles: [
      { who: "Sales", gets: "You walk into the call knowing all of it.", asks: "Prepare me for my call with Meridian Bank." },
      { who: "Sales leader", gets: "You review a deal without asking for an update.", asks: "What changed on our ten biggest deals this week?" },
      { who: "RevOps", gets: "Calls, visits and news end up on the account.", asks: "Add a summary note to every open deal over $50k." },
    ],
    proof: GTM,
  },
  {
    slug: "hot-accounts",
    group: "account",
    name: "Hot accounts",
    line: "Which ones are heating up",
    lede: "Your agent compares each target account with its usual week, and tells your team in Slack when one gets busy.",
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
    change: ["Count webinars too.", "Only for accounts with an open deal."],
    story: {
      name: "Solara Retail",
      why: "Your site sees three visits. The market sees an RFP. One warehouse sees an account that is ready to talk.",
      facts: [
        { from: "market", at: "Company news", text: "Published an RFP", now: true },
        { from: "market", at: "Company news", text: "Opening 12 stores this year", now: true },
        { from: "hubspot", text: "Chose another vendor last year" },
        { from: "gong", text: "Wanted reports by store" },
        { from: "rb2b", text: "3 visits to your pricing", now: true },
        { from: "rb2b", text: "Their COO is back on your site", now: true },
      ],
      next: ["Answer the RFP", "Open with reports by store", "Write to the COO directly"],
    },
    roles: [
      { who: "SDR", gets: "You call the account that is looking right now.", asks: "Who visited from Solara Retail, and who should I call first?" },
      { who: "Sales", gets: "You hear it when a lost deal wakes up.", asks: "Which of the deals I lost are active again?" },
      { who: "RevOps", gets: "The whole team works from one definition of hot.", asks: "Count webinars as a signal, and post hot accounts in #sales." },
    ],
    proof: GTM,
  },
  {
    slug: "missing-roles",
    group: "account",
    name: "Who to contact",
    line: "The right person to write to",
    lede: "Your agent checks who you know in each top account, finds the person you are missing and adds them to your CRM.",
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
    change: ["Always look for a security contact.", "Skip accounts without an open deal."],
    story: {
      name: "Atlas Mobility",
      why: "Your CRM knows who you talk to. The market knows who works there. One warehouse knows who is missing.",
      facts: [
        { from: "hubspot", text: "Champion: their Head of Sales" },
        { from: "hubspot", text: "No security contact on the deal" },
        { from: "market", at: "Job changes", text: "A new CISO started this month", now: true },
        { from: "market", at: "Job posts", text: "Hiring two security engineers" },
        { from: "rb2b", text: "Someone read your security page twice", now: true },
        { from: "posthog", text: "4 people active, was 1", now: true },
      ],
      next: ["Ask your champion for an intro to the CISO", "Send the CISO the security pack", "Move the signing date after the review"],
    },
    roles: [
      { who: "SDR", gets: "You know who to write to, and why them.", asks: "Who runs security at Atlas Mobility? Find their email." },
      { who: "Sales", gets: "You meet the person who can say no before they do.", asks: "Who have we never talked to on my open deals?" },
      { who: "RevOps", gets: "Every deal has its buying committee filled in.", asks: "Which open deals have no buyer? Find one for each." },
    ],
    proof: REPLIES,
  },
];

export const pageOf = (slug: string) => USE_CASE_PAGES.find((page) => page.slug === slug);
export const hrefOf = ({ slug }: { slug: string }) => `${USE_CASES_PATH}/${slug}`;
/** its title, the same wherever it is shown */
export const titleOf = ({ slug }: { slug: string }) => jobOf(slug).title;
/** its small 3D mark */
export const markOf = ({ slug }: { slug: string }) => `/lp-scheme/piece/${slug}.webp`;
/** the groups with their pages */
export const groupsOfUseCases = () => GROUPS.map((group) => ({ ...group, pages: USE_CASE_PAGES.filter((page) => page.group === group.id) }));
/** what to read after a page: the two others of its group, then the first one of the next group */
export const nextTo = ({ slug, group }: UseCasePage) => {
  const groups = groupsOfUseCases();
  const at = groups.findIndex(({ id }) => id === group);
  return [...groups[at].pages.filter((page) => page.slug !== slug), groups[(at + 1) % groups.length].pages[0]];
};

/** what the bar's menu shows (LpNav) */
export const menuOfUseCases = (): UseCaseMenu => ({
  href: USE_CASES_PATH,
  groups: groupsOfUseCases().map(({ name, pages }) => ({ name, pages: pages.map((page) => ({ label: page.name, line: page.line, href: hrefOf(page), art: markOf(page) })) })),
  card: { title: "How it works", line: "One warehouse for your agents", href: "/#how-it-works", art: "/lp-scheme/still/base-1280.webp" },
});
/** and the footer's column (LpFooter) */
export const linksOfUseCases = () => USE_CASE_PAGES.map((page) => ({ label: page.name, href: hrefOf(page) }));
