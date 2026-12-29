import { DEMO_CALL } from "@/lib/booking";
import { PRICING_PATH, WAREHOUSE_PLANS } from "@/lib/offer";

import type { Company } from "../data";
import { PRODUCT_LINE, PRODUCT_PATH } from "../product/words";
import type { SourceId } from "../Source";
import { USE_CASES_PATH } from "../use-cases";

/**
 * What a visitor can tell the agent of a use case page, and what comes back (Chat.tsx). Nothing is sent
 * anywhere: the answers of a page are written with it (data.ts), the ones about Pancake itself are here,
 * and answerTo finds the one a typed line is about. What it does not know, it says.
 *
 * Each page has four jobs of its own, and no two pages have the same ones. An answer goes as in any chat: where it
 * looked, each tool by its name, then a finding that nobody sees in one of them, said in a sentence or two, then the one
 * picture that shows it, then what was done, and where. A job is over everyone you have, never about one account, and
 * no company is in a line to pick.
 */

/** `when`: when it was, as somebody says it. `from`: the tool that knows it, or the news it was in */
export type Fact = { when: string; text: string; from: SourceId };
/** one thing looked up for the ones who are left: the tool that knows it, how many are left after it, and what is
 *  so about them, read after their number ("31 also lost their champion") */
export type Check = { from: SourceId; many: number; text: string };
/** everyone you have (`many` of `what`), then three checks, one after the other, each in another tool */
export type Cross = { many: number; what: string; checks: readonly [Check, Check, Check] };
/** somebody, by their role, and their company */
export type Person = { name: string; who: Company };
/** somebody who is left at the end: what each check knows about them, in the same order, as one short value with its
 *  unit. `why`: the same, as somebody says it */
export type Found = Person & { has: readonly [string, string, string]; why?: string };
/** what the ones who did it have in common: how many of them in 100, how many of the others (`rest`), what it was, and
 *  the tool that knows it */
export type Sign = { share: number; rest: number; text: string; from: SourceId };
/** a ranking, the longest bar first: what it is, or which company, and how many of `what` */
export type Bars = { what: string; rows: readonly (readonly [text: string | { who: Company }, many: string])[] };
/** two groups side by side, and what is not the same about them */
export type Versus = { heads: readonly [string, string]; rows: readonly { text: string; has: readonly [string, string]; from: SourceId }[] };
/** two lines that are one, until the second one falls: what they count, who each of them is, and the three moments
 *  under them */
export type Split = { what: string; stay: string; fall: string; moments: readonly [string, string, string] };
/** a company, or somebody there; the tool that knows it */
export type Mark = { who: Company; name?: string } | { from: SourceId };
/** words; one of these; the plan they are on, and the one they are ready for; a team that is hiring; a role nobody has
 *  met; yes */
export type Cell = string | Mark | { plan: readonly [today: string, next: string] } | { jobs: number } | { miss: string } | true;
/** a line each. `kind`: how wide its columns are, what goes between them (blocks.css), and how a row is said (inWords).
 *  `said`: the sentence of each row, when its cells do not make one, with `{}` for the person in its second cell.
 *  `lit`: the row to see */
export type Rows = {
  kind: "now" | "news" | "teams" | "moves" | "leaves" | "met" | "links" | "vouches" | "changed" | "said" | "brief" | "owed" | "waits" | "ready" | "risk" | "call" | "fresh" | "brings" | "reps";
  heads: readonly string[];
  rows: readonly (readonly Cell[])[];
  said?: readonly string[];
  lit?: number;
};
export type Answer = {
  /** the tools it read, and who was searched, when they are counted. A crossing has both (readsOf, overOf) */
  reads?: readonly SourceId[];
  over?: string;
  /** the answer itself, in one or two sentences */
  say: string;
  /** then one picture. Everyone you have, crossed, and the first ones who are left */
  cross?: Cross;
  found?: readonly Found[];
  signs?: { others: string; rows: readonly Sign[] };
  bars?: Bars;
  versus?: Versus;
  split?: Split;
  rows?: Rows;
  /** the message for each of them; `at`: the one that is open */
  letters?: { found: readonly (Person & { draft: string })[]; at: number };
  /** what happened there, from the oldest to the newest, and who it is about */
  facts?: readonly Fact[];
  about?: { name?: string; who: Company };
  /** what was done, and in which tool. `next`: how it goes on by itself, for a job you give once and for all */
  last?: { in: SourceId; text: string; next?: string };
  /** what to do, in order. Under the facts, `last` says the first one */
  steps?: readonly string[];
  link?: { label: string; href: string };
};
/** `q`: as somebody says it. `short`: what is on its button, for the four that are offered. `words`: the other words
 *  that call it. `is`: what any page can be told, said its own way */
export type Ask = Answer & { q: string; short?: string; words?: string; is?: "who" | "write" | "before" };

/** "4,812" */
export const figure = (many: number) => many.toLocaleString("en-US");
const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
/** where an answer looked: the tools, and among whom */
export const readsOf = ({ reads, cross }: Answer): readonly SourceId[] => reads ?? cross?.checks.map(({ from }) => from) ?? [];
export const overOf = ({ over, cross }: Answer) => over ?? (cross && `${figure(cross.many)} ${cross.what}`);

/** A row as somebody says it, for a phone, which has no room for columns: who or what it is about (`lead`, with the mark
 *  `of` it), then a sentence under it. A company in the sentence has its own mark. `end`: a number, at the other end of
 *  the first line; never words, which all start on the same edge */
export type Said = { of: Mark; lead: string; end?: string; words: readonly (string | { who: Company })[]; lit?: boolean };
export function inWords({ kind, heads, rows, said = [], lit }: Rows): readonly Said[] {
  return rows.map((row, r) => {
    const text = (n: number) => row[n] as string;
    const at = (n: number) => row[n] as { who: Company; name?: string };
    const one = (n: number) => ({ of: at(n), lead: at(n).name ? `${at(n).name}, ${at(n).who}` : at(n).who });
    /** the column a row is there for: a team that is hiring */
    const point = row.findIndex((cell) => typeof cell === "object" && "jobs" in cell);
    const [before, after] = (said[r] ?? "").split("{}");
    switch (kind) {
      case "brief":
        return { of: row[0] as Mark, lead: text(1), words: [`${text(2)}. ${text(3)}.`] };
      case "reps":
        return { of: at(1), lead: `${text(0)}: ${at(1).who}`, words: [`${text(2)}.`] };
      case "moves":
        return { of: at(2), lead: `${text(1)}, ${at(2).who}`, words: ["Used your product at ", at(0), "."] };
      case "leaves":
        return { ...one(0), words: [`Their ${text(1)} left for `, at(2), "."] };
      case "links":
        return { ...one(0), words: [before, at(1), `’s ${at(1).name}${after}`] };
      case "vouches":
        return { ...one(0), words: ["Can vouch for you at ", at(1), "."] };
      case "owed":
        return { of: at(0), lead: text(1), end: text(2), words: [`Promised to ${at(0).who}’s ${at(0).name}.`] };
      case "waits":
        return { ...one(0), end: text(2), words: [`${text(1)}.`] };
      case "ready":
        return { ...one(0), end: text(3), words: [before] };
      case "risk":
        return { ...one(0), end: text(2), words: [before] };
      case "said":
        return { ...one(0), end: text(1), words: [text(2)], lit: r === lit };
      case "met": // that you never met them is in the sentence above
        return { of: at(0), lead: `${(row[2] as { miss: string }).miss}, ${at(0).who}`, words: [`${text(3)}.`] };
      case "call": // who to call is what to read first: "The new CIO" at Coinbase
        return { of: at(0), lead: `${text(2).replace(/^The (.)/, (_, first) => first.toUpperCase())}, ${at(0).who}`, words: [before] };
      case "teams":
        return { ...one(0), words: [`Their ${lower(heads[point])} team is hiring ${(row[point] as { jobs: number }).jobs} people.`] };
      case "brings":
      case "changed":
      case "fresh":
      case "now":
      case "news":
        return { ...one(0), words: [before] };
    }
  });
}

type Line = { q: string; short?: string; words?: string };
/** What the ones who did it have in common, and the `others` don't. `done`: what was done with the ones who have the same
 *  signs now, in HubSpot */
export const pattern = ({ q, short, words = "", say, others, signs, done }: Line & { say: string; others: string; signs: readonly [Sign, Sign, Sign]; done: string }): Ask => ({
  q,
  short,
  words: `detect pattern common sign similar alike past trend ${words}`,
  reads: signs.map(({ from }) => from),
  say,
  signs: { others, rows: signs },
  last: { in: "hubspot", text: done },
});

/**
 * What a page can be told: the four jobs it shows, and what it answers to somebody who types. On every page they can
 * ask who to talk to this week, a message for each of them, and what to know before a call, with the numbers of
 * the three moments (Board.tsx). `pick`: the four to show, which may have some of these three.
 *
 * `they`: who is left at the end, when it is not some of the `what`; `so`: what to do with them; `say`, `last`: the
 * sentence and the last line of a page that shows this one. `write.reads`: the tools that know what the messages say,
 * when they are not the ones of the crossing; `day`: when it goes; `notes`: what they are, when they are not messages;
 * `opens`: what each one starts with, or `say`, the whole sentence. `before.of`: what your agent prepares; `say`: when
 * it is about a deal, and not about somebody to call.
 */
export function talk(
  {
    who,
    write,
    before,
  }: {
    who: Line & Cross & { they?: string; so: string; say?: string; last?: Answer["last"]; found: readonly [Found & { draft: string }, Found & { draft: string }, Found & { draft: string }] };
    write: Line & { reads?: Answer["reads"]; where: "lemlist" | "hubspot"; day: string; notes?: string } & ({ opens: string } | { say: string });
    before: Line & { of: string; day: string; say?: string; facts: readonly Fact[]; steps: readonly string[] };
  },
  pick: (known: Record<NonNullable<Ask["is"]>, Ask>) => readonly [Ask, Ask, Ask, Ask],
): { asks: readonly [Ask, Ask, Ask, Ask]; more: readonly Ask[] } {
  const { many, what, they = what, so, last, checks, found } = who;
  const left = checks[2].many;
  const say = who.say ?? `You have ${left} ${they} ${so} this week. Start with these three:`;
  const known = {
    who: {
      is: "who",
      q: who.q,
      short: who.short,
      words: who.words,
      say,
      cross: { many, what, checks },
      found: found.map(({ name, who: at, has, why }) => ({ name, who: at, has, why })),
      last,
    },
    write: {
      is: "write",
      q: write.q,
      short: write.short,
      words: `schedule sequence message write send reply ${write.words ?? ""}`,
      reads: write.reads ?? checks.map(({ from }) => from),
      over: `${figure(many)} ${what}`,
      say: "say" in write ? write.say : `I wrote ${left} ${write.notes ?? "messages"}. Each one starts with ${write.opens}.`,
      letters: { found: found.map(({ name, who: at, draft }) => ({ name, who: at, draft })), at: 0 },
      last: { in: write.where, text: write.where === "hubspot" ? `All ${left} are set for ${write.day}` : `lemlist sends them ${write.day}` },
    },
    before: {
      is: "before",
      q: before.q,
      short: before.short,
      words: `prepare prep call meeting rundown know reason ${before.words ?? ""}`,
      reads: Array.from(new Set(before.facts.map(({ from }) => from))),
      say: before.say ?? `I’ll brief you before each ${before.of}. Your next one is ${before.day}:`,
      about: before.say ? { who: found[0].who } : { name: found[0].name, who: found[0].who },
      facts: before.facts,
      last: { in: "hubspot", text: `I added your next step: ${lower(before.steps[0])}` },
      steps: before.steps,
    },
  } satisfies Record<string, Ask>;
  const asks = pick(known);
  return { asks, more: [known.who, known.write, known.before].filter((one) => !asks.includes(one)) };
}

const [payg, growth] = WAREHOUSE_PLANS;

const DEMO: Answer = { say: `${DEMO_CALL.minutes} minutes with François, our co-founder, on your own accounts.` };
const WORKS = { label: "How Pancake works", href: PRODUCT_PATH };
const TOOLS: Answer = {
  say: "HubSpot, Salesforce, Attio, Pipedrive, Gong, PostHog, Stripe, Intercom, Slack and more. The market data is already in: job posts, funding, job changes and company news.",
};

/** what to do with people or companies */
const ORDER =
  /^(schedule|write|draft|send|offer|give|add|remove|clean|drop|reopen|map|split|sort|score|tag|flag|thank|message|email|invite|remind|prepare|brief|turn|pull|create|launch|export|rank|detect|spot|group|match)\b/;
const NOT_A_TOOL = "(?!( me| us)?( a| an| the| all| all the| the right| some)? (how|pric\\w*|plans?|demo|tools?|agents?|integrations?|crms?|quote)\\b)";
/** a line about their own accounts, whatever its words: "who is on the free plan", "how much is our
    forecast", "draft an offer, no discount", "what CRM do they use" */
const THEIRS = new RegExp(
  [
    // it says what to do with people or companies, or asks for some, and not for a plan, a demo or a tool
    `${ORDER.source}${NOT_A_TOOL}`,
    `^(who|which|find|show|list|count|compare)\\b${NOT_A_TOOL}(?!.*\\b(it|this)\\b(?! (much|week|month|quarter|year)\\b))(?!.*\\b(hook|plug|connect|integrate|support)s?\\b)`,
    /^((all|the|free|paid|new|old|big|top|best|lost|open) )*(deals|accounts|customers|leads|users|champions|companies|trials|contacts|reps|people|prospects|buyers)\b/.source,
    // it is about what they sell, and to whom
    /\b(our|my) (\w+ ){0,2}(forecast|pipeline|revenue|deals?|customers?|accounts?|trials?|leads?|leaders?|prospects?|champions?|referrers?|fans?|contacts?|buyers?|users?|market|quarter|calls?|meetings?|renewals?)\b/.source,
    /\b(the|each|every|next|last) (\w+ )?(forecast|pipeline|revenue|deals?|customers?|accounts?|leads?|leaders?|prospects?|champions?|referrers?|fans?|contacts?|buyers?|users?|market|quarter|calls?|meetings?|renewals?)\b/.source,
    /\b(an?|any) (\w+ )?(deals?|customers?|accounts?|leads?|leaders?|prospects?|champions?|referrers?|fans?|contacts?|buyers?|users?|renewals?)\b/.source,
    /\b(companies|accounts|customers|leads|prospects|users|deals|champions|contacts) (that|who|which|using|with|in|at|from|we|take)\b/.source,
    /\b(churn|at risk|losing|upsell|expansion|pipeline|revenue)\b|\bhow much\b.*\bworth\b|\bwe (close|lose|lost|won|miss|missed|missing|promised?|said|told|met|sold)\b/.source,
    /\b(my|our|next|last|every|each) (\w+ )?demos?\b|\b(prepare|prep|write|draft|follow)\b.*\bdemos?\b/.source,
    // it is about somebody
    /\b(they|them|their|he|she|him|her|anyone|anybody|everyone|everybody)\b/.source,
  ].join("|"),
);
/** and a line about Pancake, whoever it talks about: "is our customer data safe" */
const OURS =
  /\b(you|your|pancake|data|warehouse)\b|\b(is|does|can|will|would) it\b|\b(try|run|see|show|use|test) (it|this)\b|^how much for\b|\bthey cost\b|\bper (seat|user|person|company|account|contact|lead|month)\b/;
/** what a line starts with before it asks */
const POLITE =
  /^((please|hey|hi|ok|okay|and|now|so) )*((can|could|would|will) you (please |also )?|(i want|i need|i would like|i d like)( you)? to |help me |let s )?((tell|show|give) me (?=(who|which|what|how|where|when|why)\b))?/;

const TALK = "(call|contact|talk|speak|meet|write|reach|email|message|start|thank|see)";
/** a line that asks who to talk to, in any words: "who should I contact?", "tell me who to call first" */
const WHO_TO = new RegExp(`^(help me )?((tell|show|give|update) me (on )?|(find|identify|decide|choose|pick|know) )?(who|whom|which( \\w+){1,3}?)( (should|can|could|do|must) (i|we)| (are|is) the \\w+ to| to) ${TALK}\\b`);
/** its words that say nothing about whom: the ones before the question, and the ones of any such question */
const TALKING = new RegExp(`^.*?\\b(?=who|which)|\\b(${TALK}|people|person)\\b|\\bto follow up\\b`, "g");

/** about Pancake itself. `first`: read before the page's own answers, whoever the line is about. "ours": before
    them too, and only when the line is not about their accounts. The others: when the page has nothing to say */
const ABOUT: readonly { first?: true | "ours"; when: RegExp; answer: Answer }[] = [
  {
    first: true,
    when: /\b(call|contact) me\b|\b(someone|somebody|anyone) (from|on|at) your\b|\b(call|talk|speak|chat|meeting) with (you|sales|a human|a person)\b|\b(talk|speak) to (you|sales|a human|a person|someone$)|\bwho (do|can|should|could) (i|we) (call|contact|talk|speak|reach|write|email|message)( to| with| out to)? ((at|in|from) pancake|(for|about|at|in) (support|billing))$/,
    answer: DEMO,
  },
  { first: "ours", when: /\bdemo\b|\bon (our|my)( own)? (data|numbers|accounts|customers|crm|tools|stack)\b|\b(can|could) (i|we) (try|test|see) (it|this|pancake)\b/, answer: DEMO },
  {
    first: true,
    when: /\b(are you|is (this|it)) (a |an )?(real(?! time)|live|human|bot|ai|robot|example|fake)\b|\bmade up\b|\bfake\b|\bbased on\b|\b(numbers?|totals?|figures?)\b.*\b(wrong|off|right|small|high|low)\b/,
    answer: { say: "This is an example. The companies are real, their data is made up, and the answers are written in advance. On a demo, you see your own accounts." },
  },
  {
    // what they want changed in the list, or in a message
    first: true,
    when: /^(only|skip|exclude|without|except|leave out|filter|sort)\b|\b(make|keep|write) (it|them|this|these)\b|\b(give|show) me only\b|\btoo (many|long|short)\b|\b(shorter|longer)\b/,
    answer: { say: "Your own agent would do that for the whole list. Here, the answers are written in advance." },
  },
  {
    first: true,
    when: /\bwho( else)? (can|could) (see|read|access|view)\b|\b(can|could|do) (anyone|anybody|others|other \w+) (else )?(see|read|access)\b|\baccess to (my|our)\b|\bprotect(ed|s)?\b|\b(my|our) (customer )?data\b.*\b(private|kept|stored)\b|\b(do|does) (you|pancake|it) (store|keep)\b|\bsee (my|our) (customer )?data\b|\b(train|trains|training)\b.*\b(ai|anything|models?|data)\b|\bdata\b.*\b(train|share|shared|sell|sold)\b|\b(share|sell)\b.*\b(our|my) data\b/,
    answer: { say: "Our model provider does not train its models on Pancake customer data. The privacy page says how your data is used.", link: { label: "Privacy", href: "/privacy" } },
  },
  {
    first: "ours",
    when: /^how much$|\bhow much (for|(is|does|do|would|will|are) (it|this|that|pancake|you|we|i|one|an?|the|credits?|seats?|growth|enterprise))\b|\bpric(e|es|ing) (of|for) (pancake|this|it)\b|\bpancake\b.*\b(cost|price|pricing)\b|\b(cost|costs|charge|charges|priced|expensive|cheap(est)?|credits?|free (plan|trial)|discount|seats?|(monthly|yearly|annual) (bill|price|fee))\b|\bpric(e|es|ing) (of|for|works?)\b|\bextra (money|charge|fees?)\b|\bpay per\b|^((show|give|tell|see|find|compare)( me| us)? )?((the|your|all the|the right) )?(price|prices|pricing|plans?)$|^(what|which) plans?\b/,
    answer: {
      say: `${payg.name} is ${payg.price} per credit, with no monthly subscription. ${growth.name} is ${growth.price} a month. Every plan has unlimited seats.`,
      link: { label: "Compare plans", href: PRICING_PATH },
    },
  },
  {
    first: true,
    when: /^where\b.*\b(come|comes|from|get|sourced?)\b|\bdata (sources?|providers?)\b|\b(what|which) sources\b|\b(our|my) own data\b|\bhow (do|does|can) (you|it) know\b/,
    answer: { say: "From your own tools, and from 50+ data providers that come with Pancake: job posts, funding, job changes and company news.", link: WORKS },
  },
  {
    first: "ours",
    when: /\bhow (often|frequently|fresh|recent)\b|\bhow (quickly|fast|soon) (would|will|does|can|do) (it|you|this|pancake|my agent)\b|\breal ?time\b|\bautomatic(ally)?\b|\brun (it|this) (myself|by hand|manually)\b/,
    answer: { say: "Each job runs again on the schedule you pick, and you can pause it." },
  },
  {
    first: "ours",
    when: /\b(domain|spam|deliverability|blacklist(ed)?|flagged)\b/,
    answer: { say: "Pancake sends no email itself. Your agent adds people to the lemlist sequence you already use." },
  },
  {
    first: "ours",
    when: /\b(safe|secure|privacy|gdpr|soc 2|hosted|hosting)\b|\bhosts (it|this|the)\b|\b(your|data|pancake) security\b|^((what|how) about |tell me about )?(the )?security$|\bwhere\b.*\b(data|warehouse)\b/,
    answer: { say: "Pancake hosts the warehouse, or runs it inside your own BigQuery, Snowflake or Supabase.", link: WORKS },
  },
  {
    first: true,
    when: /\bwho (is|s) (this|it|pancake)\b.*\bfor\b|\bsales or marketing\b/,
    answer: { say: "For everyone who works with your customers: sales, marketing, customer success and RevOps share one warehouse.", link: WORKS },
  },
  {
    first: "ours",
    when: /\b(what|who) (is|are|s) (pancake|this|you)\b(?! (deal|account|customer|company|person|one|week|month|quarter|year)\b)|\bhow (does|do) (it|this|pancake|you) work\b(?! with)|\bhow (it|this|pancake) works\b(?! with)|\bwhat (does|do) (pancake|you|it|this) do\b|\bis (this|it|pancake) (just|like|another|better|different)\b|\bhow is (this|it|pancake) (better|different)\b|\bcompare (this|it|pancake) (to|with)\b|\bhow (does|do) (this|it|pancake|you) compare\b|\bbuild (this|it|that) (in|on|our|my|ourselves|myself)\b|\bwhat makes (this|it|pancake|you) \w+|\bis (this|it|pancake) an? \w+ or\b|\bwhy (would|should|do|does)\b.*\b(need|use|buy|want) (this|it|pancake)\b|\b(vs|versus|alternative to)\b/,
    answer: { say: PRODUCT_LINE, link: WORKS },
  },
  {
    first: "ours",
    when: /\b(claude|chatgpt|gpt|codex|mcp|cursor|gemini|which agents?|what agents?|ai (agents?|assistants?|models?|tools?))\b/,
    answer: { say: "Claude, ChatGPT, Codex, or any agent that supports MCP. You add one connector and sign in." },
  },
  {
    first: "ours",
    when: /\b(connect|connects|integrate|integrates|integrations?|zapier|(hubspot|slack|gong|stripe|posthog) (link|connector|plugin|app)|salesforce|attio|pipedrive|zoho|dynamics|snowflake|bigquery|amplitude|(your|all the) (tools|crms?)|my crm|recordings?|transcripts?|(it|this|pancake|you) works? with|(hooks?|plugs?) (in|into|up))\b|\b(which|what) (tools|crms?)( (do|can|are|work|feed|is|does (it|this|pancake))\b|$)/,
    answer: TOOLS,
  },
  {
    first: true,
    when: /\b(can|could|do|does) (you|it|this|pancake) (also )?(do|handle|cover|help with)\b/,
    answer: { say: "Ten jobs to start with, then any other one you can say in plain words.", link: { label: "All use cases", href: USE_CASES_PATH } },
  },
  {
    first: true,
    // and not "can you write a message for them?"
    when: /\b(can|could|do|does|will|would) (you|it|pancake|my agent) (also |only |even )?((send|write|email)(?! (a|an|me|one|them|him|her)\b)|post|call|update|create|add|change|edit|delete)\b/,
    answer: {
      say: "Your agent writes in HubSpot, posts in Slack and adds people to your lemlist sequence.",
      link: WORKS,
    },
  },
  {
    first: "ours",
    when: /\bup and running\b|\bonboarding\b|\bfirst sync\b|\bhow (fast|quickly|soon) (can|could|will|would|do|are) (we|i)\b|\bwho (builds|installs)\b|\b(get started|set ?up|set (it|this) up|install|how (do|can) (i|we) (start|begin|use|try|get (it|this|access|going))|how long( (does|will|would|is|to|until|before)\b(?! an? )|$))/,
    answer: { say: "Connect your tools, then give your agent one job in plain words. You pick the first one on the demo." },
  },
  {
    first: "ours",
    when: /\b(do|does|are|is) (you|pancake) (have|offer|hiring|based|backed|funded)\b|\b(your|pancake) (team|company|investors?|support|office|founders?|competitors?|roadmap|api|partners?)\b/,
    answer: { say: "I can’t answer that one here. Ask François, our co-founder, on a demo." },
  },
  {
    when: /^(hi|hello|hey|yo|bonjour|good (morning|afternoon|evening)|help)\b|\bwhat can (i|you)\b/,
    answer: { say: "Hi. I am an example of your agent. Pick a line, or type your own." },
  },
  { when: /^(thanks?|thank you|thx|merci|great|cool|nice|wow|ok|okay|perfect)\b/, answer: { say: "You are welcome. The next one can be about your own accounts." } },
  { when: /\b(plug|plugs|works? with|syncs?|reads?|supports?|imports?)\b/, answer: TOOLS },
  { when: /\b(human|book|(talk|speak|chat) (to|with)|contact (you|us|sales))\b/, answer: DEMO },
];

/** what it says when it does not know */
export const UNKNOWN: Answer = {
  say: "I only know a few example accounts, so I can’t answer that one here. Your own agent would look it up in your warehouse.",
};

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9$ ]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(exactly|actually|really|basically) /g, "")
    .trim();
/** words that say nothing about what is asked */
const EMPTY = new Set(
  "a about add all am an and any are as at be been but by can could did do does each every find first for from get give had has have hello help hey hi how i if in into is it its just let list make me more most my need new next now of on one or our out please rank s see should show so some t tell than that the their them there these they this to too up us was we week were what when where which who whose why will with would you your account accounts agent company companies month today".split(" "),
);
/** the same word in the plural, or in another tense, is the same word */
const stem = (word: string) => word.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "");
const wordsOf = (text: string) =>
  plain(text)
    .replace(/\bsign(ed|s|ing)? ups?\b/g, "signup") // and not the signs of something
    .replace(/\blooks? like\b/g, "similar")
    .split(" ")
    .filter((word) => word && !EMPTY.has(word))
    .map(stem);

/** The answer to what somebody typed: a line of the page, somebody on it, Pancake itself, or nothing. `order`: what the
 *  page tells the agent once and for all, further down (Board.tsx). It is its first job, said another way */
export function answerTo(text: string, asks: readonly Ask[], order?: string): Ask {
  const said = plain(text);
  if (order && said === plain(order)) return asks[0];
  const as = (answer: Answer): Ask => ({ ...answer, q: text.trim() });
  const same = asks.find(({ q, short }) => said === plain(q) || (short && said === plain(short)));
  if (same) return same;
  // somebody on a list, by their company, else by their role
  const named = (one: string) => ` ${said} `.includes(` ${plain(one).replace(/^(new|your) /, "")} `);
  // the companies of an answer that are not somebody on a list: in a table, or in a ranking
  const holds = ({ rows, bars }: Ask) => [...(rows?.rows ?? []), ...(bars?.rows ?? [])].flat().some((cell) => typeof cell === "object" && "who" in cell && named(cell.who));
  const holder = asks.find(holds);
  const asked = said.replace(POLITE, "");
  const theirs =
    !(ORDER.test(asked) ? /\b(you|your|pancake)\b/ : OURS).test(asked) &&
    (THEIRS.test(asked) || (!/\b(connect|integrat\w*|works? with|plug)\b/.test(asked) && (holder || asks.some(({ found = [] }) => found.some(({ who }) => named(who))))));
  const ours = ABOUT.filter(({ first }) => !theirs || first === true);
  const about = ours.find(({ first, when }) => first && when.test(said));
  if (about) return as(about.answer);

  // what any page can be told
  const [who, write, before] = (["who", "write", "before"] as const).map((kind) => asks.find(({ is }) => is === kind)!);
  const whoTo = WHO_TO.test(asked);
  // on the page about it, that is the first job
  const list = WHO_TO.test(plain(asks[0].q)) ? asks[0] : who;
  const wants =
    /\b(what|how) (do|should|can) (i|we) (say|write|send|reply|answer)\b/.test(said) ||
    (!whoTo &&
      !/^(who|which|what|where|when|why|how|is|are)\b/.test(said) &&
      /\b(draft|write|message|messages|email|note|reply|text|intro|offer|offers|send|thank|schedule|campaign|campaigns|sequence|ask (them|him|her))\b/.test(said));
  const at = (list: readonly { name?: string; who: Company }[]) => {
    const company = list.findIndex((one) => named(one.who));
    // "the CFO at Dropbox" is not the CFO of somebody else
    return company < 0 && !holder ? list.findIndex((one) => one.name && named(one.name)) : company;
  };
  const letters = write.letters!;
  if (wants && at(letters.found) >= 0) return as({ ...write, letters: { ...letters, at: at(letters.found) } });
  if (at([before.about!]) >= 0 && /\b(why|brief|prepare|prep|call|meeting|catch)\b/.test(said)) return before;
  for (const { cross, found = [] } of [who, ...asks]) {
    const n = at(found);
    if (n < 0) continue;
    const { name, who: where } = found[n];
    return as({ say: `${/^Your /.test(name) ? name : `The ${name.replace(/^New /, "new ")}`} at ${where} is on your list. Here is why.`, cross, found: [found[n]] });
  }
  if (holder && !wants) return as(holder);
  if (/^what should (i|we) (do|focus on|work on|look at|start with)\b(?!.*\bnext\b)/.test(said)) return who;
  if (/\bsteps?\b|\bnext$|\bdo next\b/.test(said)) return as({ reads: before.reads, say: "Here is what I would do next.", steps: before.steps });

  // the one that has the most of these words; a message only for who wants one
  const typed = wordsOf(whoTo ? said.replace(TALKING, " ") : text);
  const score = (ask: Ask) => {
    if ((ask === write && !wants) || (ask === who && wants)) return 0;
    const known = new Set(wordsOf(`${ask.q} ${ask.words ?? ""}`));
    const hits = typed.filter((word) => known.has(word));
    // "who to ask for a referral" is not about who asked for a demo
    const more = typed.some((word) => word !== "ask" && word !== "else");
    if (hits.length === 1 && hits[0] === "ask" && more && !wordsOf(ask.words ?? "").includes("ask")) return 0;
    const many = hits.length;
    if (ask === list && whoTo) return many + 0.5;
    return many && ask === who && /^who\b/.test(said) ? many + 0.5 : many; // "who might leave?"
  };
  const best = asks.map((ask) => [score(ask), ask] as const).sort((a, b) => b[0] - a[0])[0];
  // "draft an email to the biggest one": one word is not enough to be about something else than the messages
  if (best[0] < 2 && /^(please )?(draft|write|email|message|reply|ask)\b/.test(said)) return write;
  if (best[0] > 0) return best[1];
  if (/^(why|tell me more)\b/.test(said)) return before;
  if (wants) return write;
  const other = ours.find(({ when }) => when.test(said));
  if (other) return as(other.answer);
  // nothing but small words: "who?", "what is new?"
  return typed.length ? as(UNKNOWN) : who;
}
