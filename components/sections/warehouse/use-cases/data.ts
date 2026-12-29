import type { BentoSlotId } from "@/components/sections/landing-v3/lp-bento-data";
import type { UseCaseMenu } from "@/components/sections/landing-v3/LpNavUseCases";

import { PRODUCT_PATH } from "../product/words";
import type { Company } from "../data";
import type { SourceId } from "../Source";
import { ALL_USE_CASES, jobOf, USE_CASES_PATH } from "../use-cases";
import { pattern, talk, type Ask } from "./asks";
import type { Picture } from "./Drawings";

/**
 * The ten use cases: one page each, the hub, the menu of the bar and the footer all read them here,
 * by the way a company sells. Their title, their picture and what the agent reads for them are
 * the homepage's (../use-cases.ts): a use case has one name wherever it is shown. The companies are the ones
 * of ../data.ts, and what is said about them is an example. A person is named by their role, never with an
 * invented name.
 */

export { USE_CASES_PATH };

/**
 * Every source and every action of these pages is one the product has (its library of integrations, read
 * on 2026-12-15): in HubSpot it writes contacts, companies, deals, tasks and notes, never a list or a
 * sequence; in Slack it posts in a channel; it adds people to a lemlist sequence with their own first line.
 */

/** somebody else of the team: what they tell their agent, and what comes back, in one number (`tally`). The chat knows
 *  the line too, and answers with the sentence (`say`) */
type Role = Ask & { who: "SDR" | "Sales" | "Sales leader" | "Customer success" | "Marketing" | "RevOps"; tally: readonly [many: string, what: string] };

export type UseCasePage = {
  slug: string;
  group: GroupId;
  lede: string;
  /** they are persons, and not companies */
  people?: true;
  /** what happens without it: two lines of a heading at most */
  today: string;
  /** what you tell your agent, once */
  prompt: string;
  /** the three moments, one picture each (Board.tsx). What starts it, as a drawing */
  when: { line: string; pic: Picture };
  /** how many were found (`many`), out of how many */
  find: { line: string; many: number; of: string };
  /** what is done for each of them, and in which tool: the first one and its reason (`title`), the company it is about unless
   *  it is bad news (`on`), and how many (`done`) */
  act: { line: string; where: SourceId; place: string; on?: Company; title: string; done: string };
  /** the example to talk to (Chat.tsx): four jobs that only this page has. The first one is the title of the page, done
   *  when it opens. `own`: what the visitor has instead */
  chat: { own: string } & ReturnType<typeof talk>;
  /** the same warehouse for the rest of the team */
  roles: readonly [Role, Role, Role];
  /** the customers of the page: three cards of the homepage's testimonials, from three companies */
  proof: readonly BentoSlotId[];
};

/** in the order of the homepage's five: two of sales, then the three of product */
export const GROUPS = [
  { id: "sales", name: "Sales-led", line: "Your market tells you when to call." },
  { id: "product", name: "Product-led", line: "Your product tells you who to talk to." },
  { id: "account", name: "Account-based", line: "Every call, email and visit on an account, in one place." },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];

/** a figure, a quote and a film: Vector Legal, Kinro, Praxis, or Praxis, AgentMail, Kinro */
const GTM: readonly BentoSlotId[] = ["kpiA", "quoteA", "videoLg"];
const REPLIES: readonly BentoSlotId[] = ["kpiB", "quoteB", "videoSm"];

export const USE_CASE_PAGES: readonly UseCasePage[] = [
  {
    slug: "who-to-reach-out-to",
    group: "sales",
    lede: "Out of everyone you know or could sell to, your agent finds who to contact now, and why.",
    people: true,
    today: "The right person is in your CRM. So are 20,000 others.",
    prompt: "Find the people I should contact now, and add them to HubSpot.",
    when: { line: "Someone you know comes back", pic: { draw: "back", before: "Call in June", who: "VP Sales", now: "On your site" } },
    find: { line: "The ones to contact now", many: 5, of: "of 20,000 people" },
    act: { line: "Add them to HubSpot", where: "hubspot", place: "HubSpot", on: "Airbnb", title: "Airbnb’s VP Sales is back after 6 months. Write to them", done: "5 people added" },
    chat: {
      own: "your own contacts",
      ...talk(
        {
          who: {
            q: "Who should I write to this week?",
            words: "reach out people person call talk meet hot priority start lead leads prospect signup",
            many: 20000,
            what: "people",
            so: "to contact",
            checks: [
              { from: "hubspot", many: 3120, text: "fit what you sell" },
              { from: "changes", many: 164, text: "have a new job or boss" },
              { from: "visits", many: 5, text: "also came to your site" },
            ],
            found: [
              { name: "VP Sales", who: "Airbnb", has: ["Met in June", "New boss", "3 visits"], why: "You met in June. New boss, 3 visits.", draft: "In June, [the timing was not right|hubspot]. Now that [you have a new CRO|changes], is it a better time for the plan we talked about?" },
              { name: "RevOps Lead", who: "Figma", has: ["Past user", "New job", "2 visits"], why: "Past user. New job, 2 visits.", draft: "Congratulations on [the new job|changes]. [Your last team used us every day|hubspot]. Would you like to have the same thing there?" },
              { name: "CRO", who: "Coinbase", has: ["Never met", "New job", "1 visit"], why: "You never met. New job, 1 visit.", draft: "Congratulations on [the new role|changes]. Most new CROs ask us the same thing first: which deals are real? Can I show you how they find out?" },
            ],
          },
          write: {
            q: "Write a first message to each of them.",
            short: "Write a first message",
            words: "everyone people person list",
            where: "lemlist",
            day: "Tuesday at 9 am",
            opens: "the reason to talk now",
          },
          before: {
            q: "Brief me before I call them back.",
            words: "back history remember met",
            of: "call",
            day: "today at 4 pm",
            facts: [
              { when: "In June", text: "Said the timing was not right", from: "hubspot" },
              { when: "Last week", text: "Got a new CRO", from: "changes" },
              { when: "Today", text: "Came back to your site", from: "visits" },
            ],
            steps: ["Ask what has changed since June", "Show the plan you talked about", "Offer to show it to the new CRO"],
          },
        },
        ({ write }) => [
          {
            q: "Tell me who to contact today, and why.",
            short: "Who to contact today",
            words: "contacts know past old reason",
            reads: ["hubspot", "changes", "visits"],
            say: "5 people to contact today, out of 20,000. Start with these three:",
            rows: {
              kind: "now",
              said: ["You met in June. Back on your pricing.", "Used your product at Twitch. New job.", "You never met. New CRO since Monday."],
              heads: ["Who", "How you know them", "Why now"],
              rows: [
                [{ name: "VP Sales", who: "Airbnb" }, "You met in June", "Back on your pricing page after 6 months"],
                [{ name: "RevOps Lead", who: "Figma" }, "Used your product at Twitch", "Started this job last week"],
                [{ name: "CRO", who: "Coinbase" }, "You never met", "Started Monday, then read your pricing"],
              ],
            },
            last: { in: "hubspot", text: "I added all 5 to HubSpot", next: "I’ll add the next ones when it’s time" },
          },
          {
            q: "Find everyone who said “call me later”.",
            short: "Find who said “later”",
            words: "later back told asked wait waiting timing callback promise",
            reads: ["gong", "hiring", "news"],
            say: "46 people asked you to call back later. For 8 of them, now is the time:",
            rows: {
              kind: "changed",
              said: ["“Once we hire”. They hired 6 reps.", "“Once we have a budget”. They do now.", "“Once we are in Europe”. They are."],
              heads: ["Who", "What they said", "What changed"],
              rows: [
                [{ name: "COO", who: "Reddit" }, "“Once we hire”", "6 new reps since June"],
                [{ name: "Head of Sales", who: "Lovable" }, "“Once we have a budget”", "Raised a Series C"],
                [{ name: "VP Ops", who: "Vercel" }, "“Once we are in Europe”", "New office in Dublin"],
              ],
            },
            last: { in: "hubspot", text: "I added a task to call all 8" },
          },
          {
            q: "Find past users at new companies.",
            short: "Find users who moved",
            words: "champion champions fan fans moved changed left former past job jobs new somewhere",
            reads: ["posthog", "changes", "hubspot"],
            say: "64 past users have a new job. 19 of their new companies are not customers yet:",
            rows: {
              kind: "moves",
              heads: ["Was at", "Who", "Now at"],
              rows: [
                [{ who: "Twitch" }, "RevOps Lead", { who: "Figma" }],
                [{ who: "Shopify" }, "VP Sales", { who: "Vercel" }],
                [{ who: "Instacart" }, "Head of Sales", { who: "Spotify" }],
              ],
            },
            last: { in: "hubspot", text: "I added all 19 to HubSpot" },
          },
          write,
        ],
      ),
    },
    roles: [
      {
        who: "SDR",
        q: "Find a reason to write to each contact.",
        words: "reason reasons opener line news",
        reads: ["changes", "posts", "hubspot"],
        say: "312 of your contacts have news this month. I wrote a first line for each.",
        tally: ["312", "reasons to write"],
      },
      {
        who: "Sales",
        q: "Tell me when an old contact is back.",
        words: "old again return returned site visited",
        reads: ["visits", "hubspot"],
        say: "9 people you had lost touch with came back to your site this week.",
        tally: ["9", "old contacts are back"],
      },
      {
        who: "Marketing",
        q: "Make the guest list for our next event.",
        words: "event events dinner webinar meetup guest guests",
        reads: ["luma", "hubspot"],
        say: "64 likely buyers live nearby and have met you before. Your guest list is ready.",
        tally: ["64", "on the guest list"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "warm-contacts",
    group: "sales",
    lede: "Your agent sees who likes your posts, reads your pricing or starts a trial, and tells sales.",
    people: true,
    today: "Someone reads your pricing three times, then leaves without a word.",
    prompt: "Each time someone likes a post or visits our site, add them to HubSpot.",
    when: { line: "Someone shows interest", pic: { draw: "page", times: 3 } },
    find: { line: "The real leads among them", many: 23, of: "of 4,812 people" },
    act: { line: "Add them to HubSpot and create a task", where: "hubspot", place: "HubSpot", on: "Figma", title: "Figma’s VP Sales read your pricing 3 times. Write to them", done: "23 people added" },
    chat: {
      own: "your own leads",
      ...talk(
        {
          who: {
            q: "Who should I write to this week?",
            words: "lead leads interested warm warmest signup contact people prospect start reach call talk meet priority",
            many: 4812,
            what: "people",
            so: "to write to",
            checks: [
              { from: "posts", many: 640, text: "liked one of your posts" },
              { from: "visits", many: 96, text: "also read your pricing" },
              { from: "posthog", many: 23, text: "also started a trial" },
            ],
            found: [
              { name: "VP Sales", who: "Figma", has: ["2 likes", "3 visits", "Today"], draft: "[You started a trial today|posthog], and [you are hiring 4 reps|hiring]. Can I show you how to get them selling faster?" },
              { name: "Marketing Ops", who: "Spotify", has: ["3 likes", "1 visit", "Friday"], draft: "[Thank you for liking our last posts|posts]. The next one is about getting new reps ready, and [you are hiring two|hiring]. Would you like to read it first?" },
              { name: "RevOps", who: "Lovable", has: ["1 like", "2 visits", "Monday"], draft: "[You started a trial on Monday|posthog], and [you are hiring six reps|hiring]. Should we set everything up before they start?" },
            ],
          },
          write: {
            q: "Schedule a campaign for our warm leads.",
            short: "Schedule a campaign",
            words: "leads people everyone each list",
            reads: ["posthog", "posts", "hiring"],
            where: "lemlist",
            day: "Tuesday at 9 am",
            say: "I wrote to all 23. Each message is about what that person just did:",
          },
          before: {
            q: "Brief me before every call.",
            words: "first signal source",
            of: "call",
            day: "today at 3 pm",
            facts: [
              { when: "In June", text: "Left a company that uses your product", from: "changes" },
              { when: "Monday", text: "Posted 4 sales jobs", from: "hiring" },
              { when: "Today", text: "Read your pricing again", from: "visits" },
            ],
            steps: ["Say “Good to see you back”", "Ask how the 4 hires are going", "Show how other teams get new reps ready"],
          },
        },
        ({ write }) => [
          {
            q: "Catch the leads nobody answered.",
            short: "Catch missed leads",
            words: "missed forgotten forgot unanswered waiting silent ignored slipped answer answered late",
            reads: ["visits", "posthog", "posts"],
            say: "23 leads came in this week, and nobody wrote to them. Start with these three:",
            rows: {
              kind: "waits",
              heads: ["Lead", "What they did", "Waiting for"],
              rows: [
                [{ name: "VP Sales", who: "Figma" }, "Liked a post, read your pricing 3 times", "1 day"],
                [{ name: "CTO", who: "Vercel" }, "Started a trial, then invited 2 people", "2 days"],
                [{ name: "CMO", who: "Reddit" }, "Commented on two of your posts", "4 days"],
              ],
            },
            last: { in: "hubspot", text: "I added all 23 to HubSpot", next: "I’ll add the next ones as they come" },
          },
          {
            q: "Find event guests who use us for free.",
            short: "Find free users we met",
            words: "event events meetup webinar dinner conference guest guests came attended free paying pay paid",
            say: "12 guests use your product every week, for free. Start with these three:",
            cross: {
              many: 4812,
              what: "people",
              checks: [
                { from: "luma", many: 214, text: "came to your meetups" },
                { from: "posthog", many: 47, text: "also use your product" },
                { from: "stripe", many: 12, text: "also pay nothing" },
              ],
            },
            found: [
              { name: "Engineer", who: "Vercel", has: ["2 meetups", "8 weeks", "$0"], why: "Came to 2 meetups, active for 8 weeks." },
              { name: "Product Lead", who: "Coinbase", has: ["1 meetup", "11 weeks", "$0"], why: "Came to 1 meetup, active for 11 weeks." },
              { name: "Support Lead", who: "Lovable", has: ["3 meetups", "6 weeks", "$0"], why: "Came to 3 meetups, active for 6 weeks." },
            ],
            last: { in: "hubspot", text: "I added a task in HubSpot for all 12" },
          },
          pattern({
            q: "Show me what buyers do before they buy.",
            short: "Detect buying signals",
            words: "detect signals buy buyer bought became customer first",
            say: "186 leads became customers this year. Before that, three things set them apart:",
            others: "of the others",
            signs: [
              { share: 68, rest: 9, text: "read your pricing twice", from: "visits" },
              { share: 54, rest: 11, text: "liked a post", from: "posts" },
              { share: 47, rest: 14, text: "were hiring reps", from: "hiring" },
            ],
            done: "I flagged the 23 who do all three",
          }),
          write,
        ],
      ),
    },
    roles: [
      {
        who: "SDR",
        q: "Draft a note for every new trial.",
        words: "trial trials started note",
        reads: ["posthog", "hubspot"],
        say: "I wrote 31 notes, one for each trial that started this week.",
        tally: ["31", "notes ready"],
      },
      {
        who: "Marketing",
        q: "Tell me which posts bring leads.",
        words: "post posts content works marketing brought best leads next about",
        reads: ["posts", "hubspot"],
        say: "Your post about pricing brought 14 good leads.",
        tally: ["14", "leads from one post"],
      },
      {
        who: "RevOps",
        q: "Give every lead an owner.",
        words: "owner owners crm nobody assign assignee unassigned route without flag",
        reads: ["hubspot"],
        say: "17 leads had no owner. Now they all have one.",
        tally: ["17", "leads with a new owner"],
      },
    ],
    proof: REPLIES,
  },
  {
    slug: "fresh-tam",
    group: "sales",
    lede: "Your agent keeps your target companies up to date, and tells each rep what changed.",
    today: "Your list of target accounts was right on the day you bought it.",
    prompt: "Keep my list of target companies up to date in HubSpot.",
    when: { line: "A company in your market changes", pic: { draw: "moves", who: "New VP Sales", after: "Reddit" } },
    find: { line: "The ones to call first", many: 26, of: "of 4,212 companies" },
    act: { line: "Update HubSpot and post it in Slack", where: "slack", place: "#sales", on: "Reddit", title: "Reddit goes to the top: a new VP Sales and 6 open roles", done: "26 accounts updated" },
    chat: {
      own: "your own market",
      ...talk(
        {
          who: {
            q: "Who should I call this week?",
            words: "change changed news tam list target fresh raised money funding hired hiring opened contact talk meet start priority",
            many: 4212,
            what: "companies",
            so: "to call",
            checks: [
              { from: "changes", many: 164, text: "got a new sales leader" },
              { from: "hiring", many: 71, text: "also opened sales roles" },
              { from: "posthog", many: 26, text: "also have people in a trial" },
            ],
            found: [
              { name: "New VP Sales", who: "Reddit", has: ["Monday", "6 roles", "2 people"], draft: "Congratulations on [the new role|changes]. With [6 sales roles open|hiring], can I show you how to have every new rep ready on day one?" },
              { name: "New CRO", who: "Lovable", has: ["Last week", "4 roles", "1 person"], draft: "Congratulations on [the new role|changes]. [Somebody on your team|posthog] is trying our product. Which team would you like to get ready first?" },
              { name: "New VP Sales", who: "Vercel", has: ["Tuesday", "9 roles", "3 people"], draft: "Congratulations on [the new job|changes]. [Three people on your team|posthog] are in a trial with us. Can I show you what they built?" },
            ],
          },
          write: {
            q: "Schedule a campaign for new sales leaders.",
            words: "leader everyone each new list",
            where: "lemlist",
            day: "Tuesday at 9 am",
            say: "I wrote to 26 new sales leaders, to congratulate them and offer help:",
          },
          before: {
            q: "Brief me before every first call.",
            words: "first",
            of: "first call",
            day: "today at 2 pm",
            facts: [
              { when: "Last week", text: "Opened 6 sales roles", from: "hiring" },
              { when: "Monday", text: "Started as VP Sales", from: "changes" },
              { when: "Today", text: "2 people on the team started a trial", from: "posthog" },
            ],
            steps: ["Ask about the 6 open sales roles", "Follow up on the trial", "Ask who else should see it"],
          },
        },
        () => [
          {
            q: "Keep our target companies up to date.",
            short: "Update our target list",
            words: "update clean remove removed take out delete old closed bought sold dead stale stopped fitting add added tam fresh list changed",
            reads: ["funding", "changes", "hubspot"],
            say: "26 changes in your target companies this week. Here are the latest:",
            rows: {
              kind: "fresh",
              said: ["Raised a Series C. Now has a rep.", "New VP Sales. Told its rep to call.", "Your contact left. Found the new one."],
              heads: ["Company", "What changed", "What I did"],
              rows: [
                [{ who: "Lovable" }, "Raised a Series C", "Added it, and gave it to a rep"],
                [{ who: "Reddit" }, "New VP Sales since Monday", "Told its rep to call now"],
                [{ who: "Figma" }, "Your contact left on Tuesday", "Found who replaced them"],
              ],
            },
            last: { in: "hubspot", text: "I updated HubSpot and told each rep", next: "I’ll keep the list up to date" },
          },
          pattern({
            q: "Detect patterns among our best customers.",
            short: "Study our best customers",
            words: "best customer common icp fit look buy",
            say: "Three things set your 80 best customers apart before they signed:",
            others: "of other companies",
            signs: [
              { share: 72, rest: 6, text: "had a new sales leader", from: "changes" },
              { share: 61, rest: 12, text: "were opening sales roles", from: "hiring" },
              { share: 44, rest: 5, text: "had raised a round", from: "funding" },
            ],
            done: "I added 264 companies like them",
          }),
          {
            q: "Find companies like our best customers.",
            short: "Find similar companies",
            words: "lookalike lookalikes similar alike like more companies market missing",
            say: "264 companies look just like your best customers. Start with these three:",
            cross: {
              many: 61400,
              what: "companies",
              checks: [
                { from: "changes", many: 2870, text: "have a new sales leader" },
                { from: "hiring", many: 940, text: "also opened sales roles" },
                { from: "hubspot", many: 264, text: "were not in your CRM" },
              ],
            },
            found: [
              { name: "New CRO", who: "Coinbase", has: ["Monday", "4 roles", "Added"], why: "Started on Monday, with 4 reps to hire." },
              { name: "New VP Sales", who: "Spotify", has: ["Last week", "7 roles", "Added"], why: "Started last week, with 7 reps to hire." },
              { name: "New VP Sales", who: "Figma", has: ["This month", "3 roles", "Added"], why: "Started this month, with 3 reps to hire." },
            ],
            last: { in: "hubspot", text: "I added all 264 to HubSpot" },
          },
          {
            q: "Give each rep their 20 best accounts.",
            short: "Give each rep 20 accounts",
            words: "split share territory territories assign update rep reps owner distribute best top",
            reads: ["hubspot", "changes", "hiring"],
            say: "Each rep now has their 20 best accounts. Here is who to call first:",
            rows: {
              kind: "reps",
              heads: ["Rep for", "Calls first", "Because"],
              rows: [
                ["California", { who: "Reddit" }, "Their new VP Sales started on Monday"],
                ["New York", { who: "Spotify" }, "They opened 7 sales roles"],
                ["Europe", { who: "Lovable" }, "Their new CRO started a trial"],
              ],
            },
            last: { in: "hubspot", text: "Every account has its rep in HubSpot" },
          },
        ],
      ),
    },
    roles: [
      {
        who: "SDR",
        q: "Send me every new company that fits.",
        words: "joined added entered new",
        reads: ["size", "hubspot"],
        say: "38 companies joined your TAM this week. I found who to call at each one.",
        tally: ["38", "new companies"],
      },
      {
        who: "Sales leader",
        q: "Size every new market before we hire.",
        words: "size count many number headcount germany fit rep worth market",
        reads: ["size"],
        say: "In Germany, 318 companies fit, and 134 of them have over 500 people.",
        tally: ["318", "companies to target"],
      },
      {
        who: "RevOps",
        q: "Flag every account we have twice.",
        words: "duplicate duplicates same merge clean double crm twice",
        reads: ["hubspot", "stripe"],
        say: "64 accounts are in HubSpot twice. I flagged them all.",
        tally: ["64", "accounts found twice"],
      },
    ],
    proof: REPLIES,
  },
  {
    slug: "market-upsell",
    group: "sales",
    lede: "When a customer raises money, hires or gets a new leader, your agent says what to offer.",
    today: "Your customer’s new CRO already knows you. Your CRM has no idea.",
    prompt: "Watch the news about our customers, and tell me when to upsell.",
    when: { line: "A customer has news", pic: { draw: "moves", before: "Twitch", who: "New CRO", after: "Instacart" } },
    find: { line: "The ones to call first", many: 11, of: "of 1,240 customers" },
    act: { line: "Give sales a reason to call", where: "hubspot", place: "HubSpot", on: "Instacart", title: "Instacart’s new CRO used your product at Twitch. Call them", done: "11 tasks added" },
    chat: {
      own: "your own customers",
      ...talk(
        {
          who: {
            q: "Which customers should I call this week?",
            words: "customer customers upsell signal signals news start priority expand cro leader raised funding talk meet",
            many: 1240,
            what: "customers",
            so: "to call",
            checks: [
              { from: "changes", many: 44, text: "got a new leader" },
              { from: "hiring", many: 21, text: "are also hiring reps" },
              { from: "stripe", many: 11, text: "are also on a small plan" },
            ],
            found: [
              { name: "Your champion", who: "Instacart", has: ["Monday", "9 jobs", "Team plan"], draft: "[Your new CRO|changes] used us at their last company. [You asked about a rollout to the whole sales team|gong]. Could you introduce us, so we can plan it together?" },
              { name: "Head of UK", who: "Discord", has: ["Last week", "5 jobs", "Team plan"], draft: "Congratulations on [the new job|changes]. Your US team works with us, and [you are hiring five reps in London|hiring]. Can I set them up before they start?" },
              { name: "Sales Ops", who: "Shopify", has: ["This month", "12 jobs", "Starter plan"], draft: "You have [a new VP Sales|changes], and [you are hiring 12 reps|hiring]. Here is one price for the whole sales team. Can we go through it on Thursday?" },
            ],
          },
          write: {
            q: "Write to every growing customer.",
            short: "Write to growing customers",
            words: "upsell leader champion everyone each list",
            reads: ["changes", "hiring", "gong"],
            where: "lemlist",
            day: "Thursday at 10 am",
            say: "I wrote to 11 customers. Each message is about what changed for them:",
          },
          before: {
            q: "Brief me before every customer call.",
            words: "customer",
            of: "customer call",
            day: "today at 4 pm",
            facts: [
              { when: "In June", text: "Asked for a price for the sales team", from: "gong" },
              { when: "Monday", text: "New CRO, who already knows you", from: "changes" },
              { when: "Today", text: "Posted 9 sales jobs", from: "hiring" },
            ],
            steps: ["Ask for an intro to the CRO", "Remind the CRO how they used your product", "Send a price for the whole sales team"],
          },
        },
        ({ write }) => [
          {
            q: "Tell me when to upsell a customer.",
            short: "When to upsell",
            words: "news match happened customers signal signals new vp cro cfo ceo coo chief hired",
            reads: ["changes", "hiring", "stripe"],
            say: "11 of your 1,240 customers have a reason to buy more. Start with these three:",
            rows: {
              kind: "news",
              said: ["New CRO. Offer the whole team a plan.", "New London office. Add that team.", "Hiring 12 reps. Add them to the plan."],
              heads: ["Customer", "What is new", "What to offer"],
              rows: [
                [{ who: "Instacart" }, "New CRO, who already knows you", "A plan for the whole sales team"],
                [{ who: "Discord" }, "Opened a London office", "A plan for the London team"],
                [{ who: "Shopify" }, "Hiring 12 reps", "A plan for the new reps"],
              ],
            },
            last: { in: "hubspot", text: "I added 11 tasks for account owners", next: "I’ll tell you when there is more news" },
          },
          {
            q: "Find other teams we could sell to.",
            short: "Find more teams to sell to",
            words: "next team teams department departments missing white space cross sell expand",
            reads: ["posthog", "hiring", "stripe"],
            say: "46 customers are hiring for a team that doesn’t use your product yet:",
            rows: {
              kind: "teams",
              heads: ["Customer", "Sales", "Support", "Finance"],
              rows: [
                [{ who: "Dropbox" }, true, true, { jobs: 6 }],
                [{ who: "Shopify" }, true, { jobs: 8 }, true],
                [{ who: "Replit" }, { jobs: 4 }, true, true],
              ],
            },
            last: { in: "hubspot", text: "I added 46 tasks to ask for an intro" },
          },
          pattern({
            q: "Tell me what happens before an upsell.",
            short: "Detect upsell signals",
            words: "detect signals come upsells past moved expansion",
            say: "96 customers moved up a plan this year. Three things came first:",
            others: "of those who didn’t",
            signs: [
              { share: 66, rest: 8, text: "got a new leader", from: "changes" },
              { share: 58, rest: 14, text: "were hiring reps", from: "hiring" },
              { share: 41, rest: 6, text: "had raised a round", from: "funding" },
            ],
            done: "I flagged the 11 who show all three",
          }),
          write,
        ],
      ),
    },
    roles: [
      {
        who: "Sales",
        q: "Flag customers who hire reps.",
        words: "hiring hire roles reps growing",
        reads: ["hiring", "stripe"],
        say: "52 customers are building their sales team. One of them is hiring 12 reps.",
        tally: ["52", "customers hiring reps"],
      },
      {
        who: "Customer success",
        q: "Tell me when a new leader knows us.",
        words: "leaders exec executive boss used before already welcome",
        reads: ["changes", "posthog"],
        say: "7 new leaders used your product at their last company.",
        tally: ["7", "leaders know you already"],
      },
      {
        who: "RevOps",
        q: "Make a task for every new office.",
        words: "abroad owner task offices",
        reads: ["news", "hubspot"],
        say: "9 customers opened an office this month. I added a task for each one.",
        tally: ["9", "new offices to sell to"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "hot-accounts",
    group: "account",
    lede: "When a target account raises money, hires or gets a new leader, your agent says who to call.",
    today: "Accounts say “not\u00a0now”. They never call back to say “now”.",
    prompt: "Tell me in Slack which target accounts are heating up, and who to call.",
    when: { line: "A target account has news", pic: { draw: "moves", who: "New CIO", after: "Coinbase" } },
    find: { line: "The ones to call first", many: 12, of: "of 600 target accounts" },
    act: { line: "Post who to call in Slack", where: "slack", place: "#sales", on: "Coinbase", title: "Coinbase’s new CIO used your product at Shopify. Call them", done: "12 posted" },
    chat: {
      own: "your own accounts",
      ...talk(
        {
          who: {
            q: "Who should I talk to this week?",
            short: "Who to talk to this week",
            words: "signal signals news hot target priority start moved happened call meet contact",
            many: 600,
            what: "target accounts",
            they: "people",
            so: "to talk to",
            say: "Talk to 12 people this week, one per account. Start with these three:",
            last: { in: "slack", text: "I posted all 12 in #sales" },
            checks: [
              { from: "changes", many: 58, text: "got a new leader" },
              { from: "posthog", many: 27, text: "also use your product" },
              { from: "visits", many: 12, text: "also read your pricing" },
            ],
            found: [
              { name: "New CIO", who: "Coinbase", has: ["CIO, Monday", "7 users", "2 visits"], why: "Started on Monday. 7 users there.", draft: "Congratulations on [the new role|changes]. Your last team used us every day, and [7 people on your new one|posthog] do too. Can I show you what they built?" },
              { name: "New COO", who: "Reddit", has: ["COO, Friday", "3 users", "3 visits"], why: "Read your pricing 3 times since Friday.", draft: "Congratulations on [the new role|changes]. [3 people on your team|posthog] use us every week. Can I show you what they do with it?" },
              { name: "New CISO", who: "Airbnb", has: ["CISO, today", "4 users", "1 visit"], why: "Starts today. 4 users there.", draft: "Congratulations on [the new role|changes]. [4 people on your team|posthog] use us already, so here is our security pack. What should we answer first?" },
            ],
          },
          write: {
            q: "Schedule a campaign for new leaders.",
            short: "Write to every new leader",
            words: "leader champion introduction everyone each list",
            where: "lemlist",
            day: "Tuesday at 9 am",
            say: "12 accounts have a new leader and read your pricing. I wrote to each one:",
          },
          before: {
            q: "Brief me before every call.",
            words: "next",
            of: "call",
            day: "today at 10 am",
            facts: [
              { when: "In June", text: "The last CIO asked you to wait", from: "hubspot" },
              { when: "Monday", text: "A new CIO started", from: "changes" },
              { when: "Today", text: "7 people use your product", from: "posthog" },
            ],
            steps: ["Ask how their last team used it", "Say that 7 people already use it", "Share the business case again"],
          },
        },
        ({ write }) => [
          {
            q: "Show me which accounts are heating up.",
            short: "Find accounts heating up",
            words: "news signal signals market track watch happened moved raised funding office opened target hot heat account accounts",
            reads: ["news", "visits", "hubspot"],
            say: "12 of your 600 target accounts are heating up this week. Start with these three:",
            rows: {
              kind: "call",
              said: ["7 visits. Used your product at Shopify.", "Series C. Came to your last webinar.", "Hiring 4 reps. Met you in June."],
              heads: ["Account", "What is new", "Who to call", "Why them"],
              rows: [
                [{ who: "Coinbase" }, "New CIO, 7 visits", "The new CIO", "Used your product at Shopify"],
                [{ who: "Lovable" }, "Series C, 4 visits", "The COO", "Came to your last webinar"],
                [{ who: "Airbnb" }, "Hiring 4 reps, 3 visits", "The VP Sales", "Met you in June"],
              ],
            },
            last: { in: "slack", text: "I posted all 12 in #sales", next: "I’ll post the next news as it comes" },
          },
          write,
          {
            q: "Find the first line that gets replies.",
            short: "Find our best first line",
            words: "opener openers replies reply best works test subject first line sentence",
            reads: ["lemlist", "changes", "posthog"],
            say: "Start with their new leader. It gets six times more replies than your own news:",
            bars: {
              what: "replies in 100",
              rows: [
                ["Their new leader", "24"],
                ["How they use your product", "17"],
                ["Your own news", "4"],
              ],
            },
            last: { in: "lemlist", text: "Your next 12 messages start that way" },
          },
          {
            q: "Reopen lost deals if the reason is gone.",
            short: "Reopen lost deals",
            words: "lost lose deals back again reopen reason said",
            reads: ["hubspot", "changes", "news"],
            say: "214 accounts said no this year. For 9 of them, the reason is gone:",
            rows: {
              kind: "changed",
              said: ["Didn’t know you. Hired a past user.", "No one to run it. Hired a RevOps Lead.", "Under contract. It ends in 3 weeks."],
              heads: ["Account", "Why they said no", "What changed"],
              rows: [
                [{ who: "Figma" }, "“Nobody here knows you”", "Hired one of your past users"],
                [{ who: "Vercel" }, "“Nobody here can run it”", "Hired a RevOps Lead"],
                [{ who: "Spotify" }, "“We have another contract”", "Contract ends in 3 weeks"],
              ],
            },
            last: { in: "hubspot", text: "I reopened all 9 deals" },
          },
        ],
      ),
    },
    roles: [
      {
        who: "SDR",
        q: "Tell me who visits from each account.",
        words: "visited visit visits site came",
        reads: ["visits"],
        say: "41 people visited this week. One of them came 5 times.",
        tally: ["41", "visitors this week"],
      },
      {
        who: "Sales",
        q: "Rank my 60 accounts for this week.",
        words: "rank ranking accounts mine moved order",
        reads: ["changes", "posthog", "visits"],
        say: "Done. 5 of your 60 accounts moved up since last week.",
        tally: ["5", "accounts moved up"],
      },
      {
        who: "RevOps",
        q: "Post when an account opens an office.",
        words: "post slack channel offices",
        reads: ["news", "hubspot"],
        say: "Done. 14 new offices are in #sales.",
        tally: ["14", "posted in #sales"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "account-story",
    group: "account",
    lede: "Your agent puts every call, email and visit in one story, and says what to do next.",
    people: true,
    today: "Before a big call, someone spends an hour in five tools.",
    prompt: "Before each call, tell me the account’s full story and the next step.",
    when: { line: "A big call is coming up", pic: { draw: "week", day: 1 } },
    find: { line: "What changed since the last one", many: 3, of: "changes in 214 calls and emails" },
    act: { line: "Write the brief and add next steps", where: "hubspot", place: "HubSpot", on: "Spotify", title: "Spotify’s budget is approved. Send the security pack", done: "2 tasks added" },
    chat: {
      own: "your own deals",
      ...talk(
        {
          who: {
            q: "Which calls should I prepare this week?",
            words: "matters matter who contacts people committee involved talk call meet start priority tuesday",
            many: 86,
            what: "open deals",
            they: "calls",
            so: "to prepare",
            checks: [
              { from: "hubspot", many: 24, text: "have a call this week" },
              { from: "gong", many: 15, text: "also wait for an answer" },
              { from: "visits", many: 7, text: "also visited your site" },
            ],
            found: [
              { name: "IT Security", who: "Spotify", has: ["Tuesday", "2 days", "4 visits"], draft: "Here is our security pack. It answers [the questions from your last call|gong]. Can we go through what is left [on Tuesday|hubspot]?" },
              { name: "COO", who: "Reddit", has: ["Thursday", "1 day", "2 visits"], draft: "Here is the recap [you asked for|gong]: what each team gets, and when. Is there anything to add before [Thursday|hubspot]?" },
              { name: "CFO", who: "Figma", has: ["Friday", "3 days", "1 visit"], draft: "Here are the terms [you asked about|gong], with the two changes your team wanted. Can we agree on them [on Friday|hubspot]?" },
            ],
          },
          write: {
            q: "Schedule the follow-ups.",
            words: "follow up answers answer waiting wait security review each people everyone list",
            where: "hubspot",
            day: "today at 5 pm",
            say: "I wrote 7 follow-ups. Each one answers what they asked on the call:",
          },
          before: {
            q: "Catch me up on my biggest deal.",
            words: "catch story summary summarize recap deal going happening update budget approved blocking stuck champion",
            of: "call",
            say: "Spotify approved the budget. The security review is still open:",
            day: "Tuesday at 10 am",
            facts: [
              { when: "2 weeks ago", text: "Budget approved", from: "gong" },
              { when: "Last week", text: "Security review opened", from: "hubspot" },
              { when: "Today", text: "4 people there read your pricing", from: "visits" },
            ],
            steps: ["Send the security pack", "Ask who else decides", "Share the recap with your champion"],
          },
        },
        () => [
          {
            q: "Brief every rep before each call.",
            short: "Brief every rep",
            words: "brief briefs rep reps today calls cover",
            reads: ["gong", "hubspot", "visits"],
            say: "You meet Spotify at 10 am. They have the budget, but security is waiting for you:",
            rows: {
              kind: "brief",
              heads: ["Found in", "What happened", "When", "What to do"],
              rows: [
                [{ from: "gong" }, "Budget approved", "2 weeks ago", "Agree on a start date"],
                [{ from: "hubspot" }, "Security review still open", "For 9 days", "Send the security pack"],
                [{ from: "visits" }, "4 people read your pricing", "Today", "Ask who else decides"],
              ],
            },
            last: { in: "slack", text: "I posted today’s 6 briefs in #sales", next: "I’ll write one before each call" },
          },
          {
            q: "List every promise we made on calls.",
            short: "List promises we made",
            words: "promise promises promised said follow up open todo waiting owe",
            reads: ["gong", "hubspot"],
            say: "You made 31 promises on calls this month. 6 are still open:",
            rows: {
              kind: "owed",
              heads: ["To", "What you promised", "Open for"],
              rows: [
                [{ name: "IT Security", who: "Spotify" }, "The security pack", "9 days"],
                [{ name: "COO", who: "Reddit" }, "A price for three teams", "6 days"],
                [{ name: "CFO", who: "Figma" }, "A yearly contract", "4 days"],
              ],
            },
            last: { in: "hubspot", text: "I added a task for each promise" },
          },
          {
            q: "Rank what blocks our deals.",
            short: "Rank what blocks deals",
            words: "block blocked blocking objection objections stuck hold holds slow reason reasons why",
            reads: ["hubspot", "gong"],
            say: "$1.2M of your deals is stuck on three things buyers ask for on calls:",
            bars: {
              what: "",
              rows: [
                ["Hosting in Europe", "$540k"],
                ["The security review", "$410k"],
                ["Yearly billing", "$250k"],
              ],
            },
            last: { in: "hubspot", text: "I noted the reason on each deal" },
          },
          {
            q: "Check our forecast against our calls.",
            short: "Check our forecast",
            words: "forecast pipeline quarter close closing commit number numbers sure true compare deal deals slip miss quota target ceo board",
            reads: ["hubspot", "gong"],
            say: "Your forecast is $2.4M, from 12 deals. On calls, buyers confirmed $1.6M of it:",
            rows: {
              kind: "said",
              lit: 1,
              heads: ["Deal", "Your forecast", "On the last call"],
              rows: [
                [{ who: "Spotify" }, "$320k this month", "“The budget is approved”"],
                [{ who: "Reddit" }, "$280k this month", "“Let’s talk again in the spring”"],
                [{ who: "Figma" }, "$210k this month", "“Legal is done on our side”"],
              ],
            },
            last: { in: "hubspot", text: "I flagged $800k that may slip" },
          },
        ],
      ),
    },
    roles: [
      {
        who: "Sales",
        q: "Draft a follow-up after every call.",
        words: "follow followup draft after recap",
        reads: ["gong", "hubspot"],
        say: "I drafted 23 follow-ups, one for each call this week.",
        tally: ["23", "follow-ups ready"],
      },
      {
        who: "Sales leader",
        q: "Tell me when a top deal moves.",
        words: "changed biggest pipeline forecast moved ten top deals",
        reads: ["gong", "changes", "news"],
        say: "9 of your 86 open deals moved this week.",
        tally: ["9", "deals moved this week"],
      },
      {
        who: "RevOps",
        q: "Add a summary to every open deal.",
        words: "note notes",
        reads: ["hubspot", "gong"],
        say: "All 86 open deals now have a summary in HubSpot.",
        tally: ["86", "summaries added"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "missing-roles",
    group: "account",
    lede: "On each deal, your agent finds the decision makers you have not met, and what to do next.",
    today: "The deal looks done, until someone you never met says no.",
    prompt: "Find the decision makers we never met, and add them to HubSpot.",
    when: { line: "A decision maker has never met you", pic: { draw: "roles", know: ["Champion", "User", "Security"], miss: "Finance" } },
    find: { line: "Who to meet first", many: 13, of: "people in 300 top accounts" },
    act: { line: "Add them to HubSpot and create a task", where: "hubspot", place: "HubSpot", on: "Airbnb", title: "Send Airbnb’s CFO a one-page quote", done: "13 people added" },
    chat: {
      own: "your own accounts",
      ...talk(
        {
          who: {
            q: "Who should I meet this week?",
            words: "miss missing gap gaps contact people committee role know decides decision talk call start priority",
            many: 300,
            what: "top accounts",
            they: "people",
            so: "to meet",
            checks: [
              { from: "hubspot", many: 118, text: "have a key role you’ve never met" },
              { from: "gong", many: 37, text: "also named it on a call" },
              { from: "changes", many: 13, text: "also just hired for it" },
            ],
            found: [
              { name: "CFO", who: "Airbnb", has: ["1 of 4", "2 calls", "This month"], draft: "[Your Head of Sales|hubspot] wants to start next month, once [the budget is approved|gong]. Here is one page on what it costs and what you get." },
              { name: "CISO", who: "Spotify", has: ["1 of 5", "3 calls", "Last week"], draft: "[Your team wants to start next month|gong], and the security review is now [in your hands|changes]. Here is our security pack. What should we answer first?" },
              { name: "COO", who: "Reddit", has: ["1 of 3", "1 call", "Monday"], draft: "[Your Head of Support|hubspot] wants to start this quarter, and told us [you decide together|gong]. Here is one page on how the team would use our product." },
            ],
          },
          write: {
            q: "Write to the 13 people to meet first.",
            short: "Write to decision makers",
            words: "champion introduction people person each everyone decision maker never met list",
            where: "hubspot",
            day: "tomorrow at 9 am",
            say: "I wrote to all 13. Each message starts with what their own team wants:",
          },
          before: {
            q: "Brief me before every first meeting.",
            words: "first budget",
            of: "first meeting",
            day: "today at 11 am",
            facts: [
              { when: "This month", text: "Started as CFO", from: "changes" },
              { when: "Last week", text: "Named on two calls", from: "gong" },
              { when: "Today", text: "Still not on the deal", from: "hubspot" },
            ],
            steps: ["Send a one-page quote", "Ask your champion for an intro", "Agree on a signing date"],
          },
        },
        ({ write }) => [
          {
            q: "On every deal, find who we have not met.",
            short: "Find who we never met",
            words: "decision maker makers map decide decides committee miss missing gap role roles met procurement legal kill veto",
            reads: ["hubspot", "gong", "changes"],
            say: "13 people who can say no to your deals have never met you:",
            rows: {
              kind: "met",
              heads: ["Account", "You met", "You never met", "What to do"],
              rows: [
                [{ who: "Airbnb" }, "Champion and CISO", { miss: "CFO" }, "Send a one-page quote"],
                [{ who: "Spotify" }, "Champion and CFO", { miss: "CISO" }, "Send the security pack"],
                [{ who: "Reddit" }, "Champion and CFO", { miss: "COO" }, "Ask your champion for an intro"],
              ],
            },
            last: { in: "hubspot", text: "I added all 13 to HubSpot", next: "I’ll check every new deal" },
          },
          {
            q: "Compare the deals we won and lost.",
            short: "Compare won and lost deals",
            words: "compare won win lost lose losing why difference pattern champion quiet silent ghosted",
            reads: ["hubspot", "gong"],
            say: "You win when you meet five people. You lose when you meet one.",
            versus: {
              heads: ["Deals you won", "Deals you lost"],
              rows: [
                { text: "People you met, on average", has: ["5.2", "1.4"], from: "gong" },
                { text: "Finance came to a call", has: ["81%", "22%"], from: "gong" },
                { text: "Your time to answer", has: ["1 day", "6 days"], from: "hubspot" },
              ],
            },
            last: { in: "hubspot", text: "I flagged 29 deals with one contact" },
          },
          {
            q: "Get an intro to every decision maker.",
            short: "Get warm intros",
            words: "intro introduce introduction introductions know knows warm path",
            reads: ["hubspot", "changes", "posthog"],
            say: "At 39 accounts, one of your users knows the person you’ve never met:",
            rows: {
              kind: "links",
              said: ["Worked 3 years with {}.", "Used to report to {}.", "Worked with {} until May."],
              heads: ["Your user", "Knows", "Because"],
              rows: [
                [{ name: "Head of IT", who: "Discord" }, { name: "CISO", who: "Spotify" }, "Same team for 3 years"],
                [{ name: "Finance Lead", who: "Shopify" }, { name: "CFO", who: "Airbnb" }, "Used to report to them"],
                [{ name: "Ops Lead", who: "Dropbox" }, { name: "COO", who: "Reddit" }, "Same team until May"],
              ],
            },
            last: { in: "hubspot", text: "I wrote 39 notes to ask for intros" },
          },
          write,
        ],
      ),
    },
    roles: [
      {
        who: "SDR",
        q: "Find the security lead on every open deal.",
        words: "email phone address details security runs ciso",
        reads: ["changes", "hubspot"],
        say: "I found 19 security leads. Their email and phone are in HubSpot.",
        tally: ["19", "security leads"],
      },
      {
        who: "Sales",
        q: "Tell me who can say no on each deal.",
        words: "never talked met silent sign",
        reads: ["hubspot", "gong"],
        say: "47 people can say no to your open deals. You have met 21 of them.",
        tally: ["47", "people can say no"],
      },
      {
        who: "RevOps",
        q: "Add the buyer’s name to every open deal.",
        words: "buyer buyers budget",
        reads: ["hubspot", "changes"],
        say: "26 deals were missing the buyer’s name. I added it to each one.",
        tally: ["26", "buyer names added"],
      },
    ],
    proof: REPLIES,
  },
  {
    slug: "bigger-plans",
    group: "product",
    lede: "When a customer’s usage or team grows, your agent tells sales what to offer.",
    today: "A big company on your smallest plan looks like everyone else.",
    prompt: "Find the customers who are ready for a bigger plan, and tell sales.",
    when: { line: "Usage grows on a small plan", pic: { draw: "grows", to: "×2" } },
    find: { line: "The ones ready for more", many: 18, of: "of 1,240 customers" },
    act: { line: "Create an upsell task for sales", where: "hubspot", place: "HubSpot", on: "Dropbox", title: "Dropbox’s usage doubled. Offer the Business plan", done: "18 tasks added" },
    chat: {
      own: "your own accounts",
      ...talk(
        {
          who: {
            q: "Who should I call this week?",
            words: "ready upsell upgrade expand expansion plan plans bigger growing grow customers talk meet start priority",
            many: 1240,
            what: "customers",
            so: "to call",
            checks: [
              { from: "posthog", many: 142, text: "doubled their usage" },
              { from: "stripe", many: 64, text: "are also on a small plan" },
              { from: "size", many: 18, text: "also have over 500 people" },
            ],
            found: [
              { name: "Head of Ops", who: "Dropbox", has: ["×2", "Team", "2,000 people"], draft: "Your team uses us [twice as much as in May|posthog], and you are still on [the Team plan|stripe]. Can I show you what the Business plan adds?" },
              { name: "Finance Lead", who: "Discord", has: ["×2", "Team", "800 people"], draft: "[8 people from Finance|posthog] joined on Monday, and you are on [the Team plan|stripe]. Can I show you what the Business plan adds for them?" },
              { name: "Ops Lead", who: "Instacart", has: ["×2", "Starter", "3,000 people"], draft: "[Your team tried exports|posthog] twice this week. They come with the Team plan, and you are on [the Starter plan|stripe]. Can I turn them on for you?" },
            ],
          },
          write: {
            q: "Write an offer for each of them.",
            words: "upsell everyone each list",
            where: "lemlist",
            day: "Wednesday at 9 am",
            notes: "offers",
            say: "I wrote 18 offers. Each one is based on how they use your product:",
          },
          before: {
            q: "Brief me before every upsell call.",
            words: "upsell",
            of: "upsell call",
            day: "today at 2 pm",
            facts: [
              { when: "In May", text: "Chose the Team plan", from: "stripe" },
              { when: "This month", text: "Opened 9 jobs in Operations", from: "hiring" },
              { when: "Today", text: "Uses your product twice as much", from: "posthog" },
            ],
            steps: ["Offer the Business plan", "Start with what their team uses most", "Say why now: usage doubled, and the team is growing"],
          },
        },
        () => [
          {
            q: "Flag who is ready for a bigger plan.",
            short: "Flag who is ready for more",
            words: "ready bigger plan upgrade upgrades small starter free usage grew doubled",
            reads: ["posthog", "stripe", "size"],
            say: "18 customers are ready for a bigger plan, worth $340k more a year:",
            rows: {
              kind: "ready",
              said: ["Usage doubled. Ready for Business.", "A new team joined. Ready for Business.", "Tried a paid feature. Ready for Team."],
              heads: ["Customer", "What changed", "Plan", "Worth"],
              rows: [
                [{ who: "Dropbox" }, "Usage doubled in 3 months", { plan: ["Team", "Business"] }, "+$48k a year"],
                [{ who: "Discord" }, "A new team joined on Monday", { plan: ["Team", "Business"] }, "+$36k a year"],
                [{ who: "Instacart" }, "Tried a paid feature twice", { plan: ["Starter", "Team"] }, "+$12k a year"],
              ],
            },
            last: { in: "hubspot", text: "I added 18 tasks for sales", next: "I’ll flag the next ones" },
          },
          {
            q: "Rank customers by what they could buy.",
            short: "Rank who can buy more",
            words: "rank ranking potential biggest worth white space expand expansion room size more could",
            reads: ["stripe", "size", "posthog"],
            say: "38 customers could pay you $2.8M more a year. Others their size already do:",
            bars: {
              what: "more",
              rows: [
                [{ who: "Shopify" }, "$310k"],
                [{ who: "Instacart" }, "$240k"],
                [{ who: "Replit" }, "$180k"],
              ],
            },
            last: { in: "hubspot", text: "I added 3 tasks, worth $730k a year" },
          },
          {
            q: "Find trials that act like top customers.",
            short: "Find our best trials",
            words: "trial trials act best behave convert signup signups",
            say: "17 trials act like your best customers did in week one. Call these three first:",
            cross: {
              many: 420,
              what: "trials",
              checks: [
                { from: "posthog", many: 96, text: "use it most days" },
                { from: "hiring", many: 44, text: "are also hiring" },
                { from: "intercom", many: 17, text: "also asked about plans" },
              ],
            },
            found: [
              { name: "Ops Lead", who: "Figma", has: ["6 of 7 days", "5 jobs", "Monday"], why: "Active 6 days out of 7, with 5 open jobs." },
              { name: "Support Lead", who: "Lovable", has: ["5 of 7 days", "9 jobs", "Today"], why: "Active 5 days out of 7, with 9 open jobs." },
              { name: "Product Lead", who: "Vercel", has: ["7 of 7 days", "3 jobs", "Last week"], why: "Active every day, with 3 open jobs." },
            ],
            last: { in: "hubspot", text: "I added a task to call all 17" },
          },
          {
            q: "Explain why small accounts grow.",
            short: "Why small accounts grow",
            words: "detect signs makes pattern why grow grew growth upgrade upgrades before stay difference compare common",
            reads: ["posthog", "intercom", "hiring"],
            say: "Small accounts grow when a second team joins in the first month.",
            versus: {
              heads: ["They grew", "They didn’t"],
              rows: [
                { text: "A second team in month one", has: ["74%", "9%"], from: "posthog" },
                { text: "Asked support in week one", has: ["61%", "18%"], from: "intercom" },
                { text: "An open job in the same team", has: ["52%", "14%"], from: "hiring" },
              ],
            },
            last: { in: "hubspot", text: "I flagged 37 accounts like this" },
          },
        ],
      ),
    },
    roles: [
      {
        who: "Sales",
        q: "Tell me when a big company signs up.",
        words: "starter top size people big still signup signups",
        reads: ["posthog", "size"],
        say: "41 big companies signed up this month. 12 of them have over 1,000 people.",
        tally: ["41", "big companies this month"],
      },
      {
        who: "Customer success",
        q: "Tell me when a second team starts.",
        words: "team teams joined use onboarding welcome new",
        reads: ["posthog"],
        say: "A second team started at 12 accounts this week.",
        tally: ["12", "accounts with two teams"],
      },
      {
        who: "RevOps",
        q: "Flag free accounts that raise money.",
        words: "free raised raise money funding round",
        reads: ["stripe", "funding"],
        say: "33 of your 640 free accounts raised a round this quarter.",
        tally: ["33", "free accounts flagged"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "churn-alerts",
    group: "product",
    lede: "When usage drops or a champion leaves, your agent warns you before the customer cancels.",
    today: "Your customers leave weeks before they cancel.",
    prompt: "Find the customers who may leave soon, and ask sales to call them.",
    when: { line: "Usage drops, or a champion leaves", pic: { draw: "falls", to: "−50%" } },
    find: { line: "The ones most at risk", many: 14, of: "of 1,240 customers" },
    act: { line: "Add a task for sales", where: "hubspot", place: "HubSpot", on: "Netflix", title: "Netflix logs in half as much. Book a renewal call", done: "14 tasks added" },
    chat: {
      own: "your own customers",
      ...talk(
        {
          who: {
            q: "Who should I call this week?",
            words: "churn churning risk leave leaving cancel cancelling lose losing quiet unhappy customers usage active talk meet start priority",
            many: 1240,
            what: "customers",
            so: "to call",
            checks: [
              { from: "posthog", many: 96, text: "use your product half as much" },
              { from: "changes", many: 31, text: "also lost their champion" },
              { from: "stripe", many: 14, text: "also pay over $10k a year" },
            ],
            found: [
              { name: "New admin", who: "Twitch", has: ["−64%", "Last week", "$31k"], draft: "Welcome. [You look after the workspace now|posthog], and [the single sign-on your team asked for|gong] is live. Can I help you set everybody up this week?" },
              { name: "Head of Sales", who: "Netflix", has: ["−50%", "November", "$84k"], draft: "[Your Head of Ops|changes] ran this with us until November, and [6 people|posthog] still use it. Who should I work with from now on?" },
              { name: "CTO", who: "Perplexity", has: ["−80%", "This month", "$24k"], draft: "[Your IT Lead left this month|changes], and [your API calls stopped|posthog] the same week. I can set it all up again with you in one call. Does Thursday work?" },
            ],
          },
          write: {
            q: "Check in with every customer at risk.",
            short: "Schedule a check-in",
            words: "champion replaces takes over admin everyone each list someone wants cancel",
            reads: ["posthog", "changes", "gong"],
            where: "lemlist",
            day: "Monday at 9 am",
            say: "I wrote to the 14 customers at risk. Each message is about what changed:",
          },
          before: {
            q: "Brief me before every check-in.",
            words: "check happened",
            of: "check-in",
            day: "today at 3 pm",
            facts: [
              { when: "In September", text: "Asked for single sign-on", from: "gong" },
              { when: "Last week", text: "Your champion left", from: "changes" },
              { when: "Today", text: "Only 5 people log in", from: "posthog" },
            ],
            steps: ["Say that single sign-on is live", "Offer to set up the team again", "Ask what the new admin needs first"],
          },
        },
        ({ write }) => [
          {
            q: "Warn me when a customer may leave.",
            short: "Find who may leave soon",
            words: "big biggest top large slow slowing drop drops dropped renew renews usage half less risk",
            reads: ["posthog", "changes", "stripe"],
            say: "14 of your 1,240 customers may leave soon, worth $410k a year:",
            rows: {
              kind: "risk",
              said: ["Logins halved. Book a renewal call.", "Champion left. Call the new admin.", "Stopped using the API. Ask why."],
              heads: ["Customer", "What changed", "Renewal", "What to do"],
              rows: [
                [{ who: "Netflix" }, "Logins down by half this month", "$84k in 18 days", "Book a renewal call"],
                [{ who: "Twitch" }, "Your champion left last week", "$31k in 32 days", "Call the new admin"],
                [{ who: "Perplexity" }, "No API calls for 3 weeks", "$24k in 45 days", "Ask their CTO why"],
              ],
            },
            last: { in: "hubspot", text: "I added 14 tasks for account owners", next: "I’ll warn you about the next ones" },
          },
          {
            q: "Find every champion who just left.",
            short: "Find champions who left",
            words: "follow champion champions leave leaves left went go goes moved",
            reads: ["hubspot", "changes"],
            say: "44 champions left this quarter. Each is a customer to keep, and a company to win:",
            rows: {
              kind: "leaves",
              heads: ["To keep", "Champion", "To win"],
              rows: [
                [{ who: "Twitch" }, "RevOps Lead", { who: "Figma" }],
                [{ who: "Netflix" }, "Head of Ops", { who: "Reddit" }],
                [{ who: "Perplexity" }, "IT Lead", { who: "Airbnb" }],
              ],
            },
            last: { in: "hubspot", text: "I added two calls for each of them" },
          },
          {
            q: "Detect the first signs of churn.",
            short: "Detect signs of churn",
            words: "customers cancel compare lost lose losing kept keep difference pattern churn churned before cause causes why came",
            reads: ["stripe", "posthog"],
            say: "6 weeks before they cancel, customers start to log in less often.",
            split: { what: "Logins a week", stay: "Customers you kept", fall: "Customers you lost", moments: ["12 weeks before", "6 weeks before", "They cancel"] },
            last: { in: "hubspot", text: "I flagged 14 customers on this path" },
          },
          write,
        ],
      ),
    },
    roles: [
      {
        who: "Customer success",
        q: "Tell me which teams stop logging in.",
        words: "stopped teams mine using win back login",
        reads: ["posthog"],
        say: "9 teams went quiet this week, and 5 of them are in Finance.",
        tally: ["9", "teams went quiet"],
      },
      {
        who: "Sales",
        q: "Tell me when a lost customer is back.",
        words: "win back again return returned former",
        reads: ["visits", "hubspot"],
        say: "6 customers who left came back to your site this month.",
        tally: ["6", "lost customers are back"],
      },
      {
        who: "RevOps",
        q: "Post every account at risk.",
        words: "post slack channel",
        reads: ["posthog", "changes"],
        say: "Done. The 14 accounts are in #customers.",
        tally: ["14", "posted in #customers"],
      },
    ],
    proof: GTM,
  },
  {
    slug: "ambassadors",
    group: "product",
    lede: "Your agent finds the people who use your product the most, and asks them to recommend you.",
    people: true,
    today: "Your biggest fans are already in your product, among thousands of users.",
    prompt: "Find our biggest fans, and ask them to join our ambassador program.",
    when: { line: "A user comes back almost every day", pic: { draw: "days", days: 27 } },
    find: { line: "The ones who use it the most", many: 16, of: "of 6,480 users" },
    act: { line: "Ask them to become ambassadors", where: "lemlist", place: "lemlist", on: "Shopify", title: "Add Shopify’s Ops Lead to your ambassador program", done: "16 people added" },
    chat: {
      own: "your own users",
      ...talk(
        {
          who: {
            q: "Who should I thank this week?",
            words: "fan fans ambassador ambassadors power user users active best biggest love teammates uses most talk meet start priority",
            many: 6480,
            what: "users",
            so: "to thank",
            checks: [
              { from: "posthog", many: 410, text: "are active most days" },
              { from: "stripe", many: 72, text: "also moved up a plan" },
              { from: "posts", many: 16, text: "also posted about you" },
            ],
            found: [
              { name: "Ops Lead", who: "Shopify", has: ["27 days", "In March", "1 post"], draft: "[You brought us 4 new companies|hubspot] this year, and [your post last week|posts] made our day. Thank you. Would you like to join our ambassador program?" },
              { name: "Support Lead", who: "Replit", has: ["29 days", "In May", "2 posts"], draft: "You used the product [29 days out of 30|posthog], and [your two posts|posts] brought us 3 new companies. Would you like to join our ambassador program?" },
              { name: "Growth Lead", who: "Dropbox", has: ["26 days", "In June", "1 post"], draft: "[Your post about us|posts] was a great read, and [you brought us 2 new companies|hubspot]. Thank you. Would you like to try our new features first?" },
            ],
          },
          write: {
            q: "Thank every user who posts about us.",
            short: "Thank our fans",
            words: "thanks user each everyone post list",
            reads: ["posthog", "hubspot", "posts"],
            where: "lemlist",
            day: "Friday at 10 am",
            notes: "thank-you notes",
            opens: "what they did for you",
          },
          before: {
            q: "Brief me before every user call.",
            words: "user",
            of: "user call",
            day: "today at 5 pm",
            facts: [
              { when: "In March", text: "Moved to a bigger plan", from: "stripe" },
              { when: "In June", text: "Invited 6 teammates", from: "posthog" },
              { when: "Last week", text: "Posted about you", from: "posts" },
            ],
            steps: ["Thank them for the 6 teammates", "Invite them to the ambassador program", "Ask to see one workflow"],
          },
        },
        ({ write }) => [
          {
            q: "Turn our biggest fans into ambassadors.",
            short: "Find our biggest fans",
            words: "users user bring brings brought companies refer referral referrals recommend fan ambassador ambassadors best",
            reads: ["posthog", "hubspot", "stripe"],
            say: "16 of your 6,480 users are real fans. They already bring you $310k a year:",
            rows: {
              kind: "brings",
              said: ["Brought 6 teammates and 4 customers.", "Brought 8 teammates and 3 customers.", "Brought 4 teammates and 2 customers."],
              heads: ["User", "Active", "Added", "Brought"],
              rows: [
                [{ name: "Ops Lead", who: "Shopify" }, "27 days of 30", "6 teammates", "4 new customers"],
                [{ name: "Support Lead", who: "Replit" }, "29 days of 30", "8 teammates", "3 new customers"],
                [{ name: "Growth Lead", who: "Dropbox" }, "26 days of 30", "4 teammates", "2 new customers"],
              ],
            },
            last: { in: "hubspot", text: "I drafted a message to all 16", next: "I’ll do the same for new fans" },
          },
          {
            q: "Find a reference for every open deal.",
            short: "Find customer references",
            words: "reference references vouch deal deals customer intro g2 review reviews testimonial testimonials case study quote",
            reads: ["hubspot", "posthog"],
            say: "For 58 of your 86 open deals, you have a fan with the same job as your buyer:",
            rows: {
              kind: "vouches",
              heads: ["Your fan", "Your buyer"],
              rows: [
                [{ name: "Ops Lead", who: "Shopify" }, { name: "COO", who: "Spotify" }],
                [{ name: "Support Lead", who: "Replit" }, { name: "Head of Support", who: "Reddit" }],
                [{ name: "Growth Lead", who: "Dropbox" }, { name: "VP Growth", who: "Lovable" }],
              ],
            },
            last: { in: "hubspot", text: "I wrote 58 notes to ask for help" },
          },
          {
            q: "Rank posts about us by the trials they bring.",
            short: "Rank posts by new trials",
            words: "post posts posted social content video works best trial trials",
            reads: ["posts", "posthog"],
            say: "Your users posted about you 212 times. Videos bring the most trials:",
            bars: {
              what: "trials",
              rows: [
                ["Videos of one workflow", "64"],
                ["Before and after posts", "31"],
                ["Lists of tools", "5"],
              ],
            },
            last: { in: "lemlist", text: "I asked your 16 top fans for a video" },
          },
          write,
        ],
      ),
    },
    roles: [
      {
        who: "Marketing",
        q: "Find a speaker for every event.",
        words: "support event events speaker speakers",
        reads: ["posthog"],
        say: "3 events, and a speaker for each. The first one has built 21 workflows.",
        tally: ["3", "speakers found"],
      },
      {
        who: "Sales",
        q: "Tell me when a fan changes jobs.",
        words: "power moves moved somewhere new job left",
        reads: ["posthog", "changes"],
        say: "21 power users have a new job. 14 of their new companies are not customers yet.",
        tally: ["21", "now at another company"],
      },
      {
        who: "RevOps",
        q: "Flag users who are active every day.",
        words: "many number daily day belongs program",
        reads: ["posthog"],
        say: "96 of your 6,480 users were active every day this month.",
        tally: ["96", "users flagged"],
      },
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
/** what to read after a page: the two that come after it in its group, then the first one of the next group */
export const nextTo = ({ slug, group }: UseCasePage) => {
  const groups = groupsOfUseCases();
  const at = groups.findIndex(({ id }) => id === group);
  const { pages } = groups[at];
  const here = pages.findIndex((page) => page.slug === slug);
  return [...[...pages.slice(here + 1), ...pages.slice(0, here)].slice(0, 2), groups[(at + 1) % groups.length].pages[0]];
};

/** what the bar's menu shows (LpNav) */
export const menuOfUseCases = (): UseCaseMenu => ({
  href: USE_CASES_PATH,
  groups: groupsOfUseCases().map(({ name, pages }) => ({ name, pages: pages.map((page) => ({ label: titleOf(page), href: hrefOf(page), art: markOf(page) })) })),
  card: { title: "How Pancake works", line: "What goes in, what comes out", href: PRODUCT_PATH, art: "/lp-scheme/still/base-1280.webp" },
});
/** and the footer's column (LpFooter), in the homepage's order */
export const linksOfUseCases = () => ALL_USE_CASES.map(({ page, title }) => ({ label: title, href: hrefOf({ slug: page }) }));
