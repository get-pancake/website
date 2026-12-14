/**
 * The toy pictures' words (the vision homepage's 1-2-3 and its four features, 2026-11-12): what
 * the badges say, and what each picture shows (its alt). In scripts/homepage-lint.mjs FILES:
 * every string here is linted. A code key (id, kind, tone, logo, icon…) is skipped by the lint,
 * so copy sits in `text`, `label`, `name`, `alt` and the like.
 *
 * The 1-2-3 keeps the page's own data (lp-vision-data.ts: the four sources, the two tables, the
 * six kinds of signal, the account, the Play); this file adds what the new pictures say on top.
 * The rules of lp-vision-data.ts hold: no person is named, a source or a kind of signal is shown
 * with a tool's own mark, a badge is three words at most.
 */
import { STORY_PING } from "./lp-story-ping-data";
import type { VisionStepVariant } from "./lp-vision-data";

/* ── 01 · your sources connect, the tables come up ── */
export const TOY_SOURCES = {
  /** what each source sends as it connects, in VSTEP_SOURCES' order (CRM, events, product, website) */
  sends: [{ text: "Deal updated" }, { text: "Attended your event" }, { text: "New signup" }, { text: "Pricing page viewed" }],
  /** The picture goes round (founder, 2026-11-12: "ça redémarre pas de zéro, mais tu as d'autres
      signaux qui se connectent en plus, genre le meeting recorder"): on its next round four more
      sources take the docks, left to right, each a kind, the mark of a tool that holds it, and
      what it sends. The round after, the first four are back, and so on: the tables only grow. */
  more: [
    { id: "meetings", label: "Meetings", logo: "/integrations/zoom.svg", text: "Meeting recorded" },
    { id: "support", label: "Support", logo: "/integrations/zendesk.svg", text: "Ticket opened" },
    { id: "billing", label: "Billing", logo: "/integrations/stripe.svg", text: "Plan upgraded" },
    { id: "calendar", label: "Calendar", logo: "/integrations/googlecalendar.svg", text: "Demo booked" },
  ],
  alt: "Animation: your CRM, your events, your product and your website plug into Pancake one after the other. Each one sends what happened: a deal updated, someone attended your event, a new signup, a pricing page viewed. Rows come out of the machine onto two piles in front of it: companies and people. Then other sources take their place, your meetings, your support, your billing and your calendar, and the tables keep growing.",
} as const;

/* ── 02 · a radar over one account. Its first scan is the page's own (VSTEP_SIGNALS,
   VSTEP_ACCOUNT). The picture goes round (founder, 2026-11-12: "d'autres formats de points qui
   apparaissent, d'autres petites badges et un autre nom de boîte"): its next scan is another
   account of the hero's tables, and four other signals, as blocks. `id`: the kind of signal
   (VSTEP_SIGNALS: its mark and its tone); the two kinds the first scan leaves quiet are here. ── */
export const TOY_RADAR = {
  next: {
    account: { name: "Deel", own: "open deal" },
    signals: [
      { id: "hiring", text: "headcount up" },
      { id: "tech", text: "switched CRM" },
      { id: "reviews", text: "new reviews" },
      { id: "team", text: "new CRO" },
    ],
  },
  alt: "Animation: a radar over one account, Datadog, using 49 of 50 seats. Its hand turns once and four signals land round the account as it passes, each with the source that found it: a new VP Sales, new funding, visits up, hiring SDRs. A line then connects the dots, into the account. Then the radar scans another account, Deel, an open deal: headcount up, switched CRM, new reviews, a new CRO.",
} as const;

/* ── 03 · the Brain, as the app draws it and as the designer drew it on the page: a fine, flat
   graph of coloured hubs and dots round a dark centre. It is the one picture of the seven that is
   not a 3D set. Two 3D versions were tried and turned down on the preview (2026-11-12): the
   graph as soft beads on rods ("ça fait trop atome et trop d'ombre, on comprend pas"), then a
   brain as a toy ("je trouve ça cringe de ouf ! Trouve autre chose").
   The founder's example for the Play (2026-11-12): "contact the 24 people who created an account
   after coming to your event last week". Until 2026-11-16 two smaller ideas came out before it
   (Ramp and its lost deal, the accounts hiring SDRs): with the three tags and the Play, six labels
   at once round the graph, too many. ── */
export const TOY_BRAIN = {
  uses: [{ label: "Plans" }, { label: "Usage" }, { label: "Rules" }],
  play: { text: "Customers using at least 95% of their seats." },
  next: {
    uses: [{ label: "Renewals" }, { label: "Accounts" }, { label: "Activity" }],
    play: { text: "Customers whose usage fell before renewal." },
  },
  alt: "Your Brain holds the rules for two saved Views. One shows customers using at least 95% of their seats. The other shows customers whose usage fell before renewal.",
} as const;

/** what each toy picture of the 1-2-3 shows: its stage's aria-label (LpVisionSteps.tsx) */
export const TOY_STEP_ALT: Partial<Record<VisionStepVariant, string>> = {
  t1: TOY_SOURCES.alt,
  t2: TOY_RADAR.alt,
  t3: TOY_BRAIN.alt,
};

/* ── "Remember every touch with every buyer": one buyer's touches, in the order they happened
   (the dates and the four touches are the history story's, lp-story-problems-data.ts), and the
   count of what was kept as each one is filed ── */
export const TOY_JOURNEY = {
  touches: [
    { when: "Sep 12", text: "Came to your event", logo: "/lp/vendor-logos/luma.svg" },
    { when: "Sep 30", text: "Signed up", logo: "/lp/vendor-logos/posthog.svg" },
    { when: "Oct 21", text: "Asked about pricing", icon: "chat" },
    { when: "Nov 4", text: "Replied to you", icon: "reply" },
  ],
  kept: [{ text: "1 touch kept" }, { text: "2 touches kept" }, { text: "3 touches kept" }, { text: "4 touches kept" }],
  alt: "Animation: one buyer goes from stop to stop along a track, and each touch keeps its date. Sep 12, came to your event. Sep 30, signed up. Oct 21, asked about pricing. Nov 4, replied to you. Under the track, a dot fills for each one: 4 touches kept.",
} as const;

/* ── "See one buyer behind three records": the same person as three sources know them (the
   meeting's own example, lp-story-problems-data.ts DEDUP: an event, a product signup, a social
   profile, under a work email and a personal one), back lane to front lane
   (toys/studio/scene-merge.js LANES), then the one record ── */
export const TOY_MERGE = {
  sightings: [
    { from: "Your event", text: "Work email", logo: "/lp/vendor-logos/luma.svg" },
    { from: "Your product", text: "Personal email", logo: "/lp/vendor-logos/posthog.svg" },
    // founder, 2026-11-12: "on met le logo X et on laisse marqué Social Profile"
    { from: "Social profile", text: "No email", logo: "/integrations/x.svg" },
  ],
  one: { text: "One buyer" },
  alt: "Animation: the same person is seen three times. At your event, under a work email. In your product, under a personal email. On a social profile, with no email. Three pawns leave the three sources, meet on one stand and become one buyer, who keeps the colour of each source.",
} as const;

/* ── "Bring you the next deal before you ask": the conversation is the ping story's own
   (lp-story-ping-data.ts STORY_PING: the founder's words are there); this picture puts a phone
   beside it, which lights up by itself ── */
export const TOY_PING = {
  alt: `Animation: a phone lying on a table lights up by itself. ${STORY_PING.contact} writes first: ${STORY_PING.messages
    .map((message) => (message.from === "me" ? `You answer: ${message.text}.` : message.text))
    .join(" ")}`,
} as const;

/* ── "Run your revenue engine from Claude": Claude's window (its own words are the mcp story's,
   lp-story-mcp-data.ts) on a cable to the engine. The job is the page's own story, told from
   Claude: the three steps are the 1-2-3 (your Brain, your tables, the market's signals) and the
   answer is the Play the Brain's card names (VSTEP_BRAIN). No count, no person's name. ── */
export const TOY_ENGINE = {
  ask: { text: "Who’s running out of seats?" },
  steps: [
    { id: "brain", text: "Read your Brain" },
    { id: "tables", text: "Query your tables" },
    { id: "radar", text: "Check market signals" },
  ],
  say: { text: "Datadog has one left." },
  rows: [
    { name: "Used", value: "49 of 50 seats" },
    { name: "Why", value: "3 new users" },
  ],
  more: [
    {
      ask: { text: "Which signups stand out?" },
      say: { text: "Plaid’s team grew." },
      play: { name: "Product usage" },
      rows: [
        { name: "Who", value: "VP Engineering at Plaid" },
        { name: "Why", value: "Added 4 teammates" },
      ],
    },
    {
      ask: { text: "Where did our buyers move?" },
      say: { text: "One just joined Ramp." },
      play: { name: "Past buyers" },
      rows: [
        { name: "Who", value: "VP Sales at Ramp" },
        { name: "Why", value: "Past buyer at Notion" },
      ],
    },
  ],
  alt: "Claude reads your rules, queries your tables and checks market signals. Datadog has one seat left after three new users joined. The next examples cover Plaid’s signups and a buyer who moved from Notion to Ramp.",
} as const;
