import { DEMO_CALL } from "@/lib/booking";
import { formatDollars } from "@/lib/pricing";
import { WHITE_GLOVE_INITIAL_MONTHS, WHITE_GLOVE_MONTHLY_DOLLARS } from "@/lib/white-glove";

/**
 * /white-glove copy (PAN-2368). Every fact is the owner-confirmed offer of
 * October 18, 2026 (pancake/gtm/white-glove-program): the price and term come
 * from lib/white-glove.ts. Since 2026-12-15 the page says what it is, managed
 * outbound, next to the GTM warehouse that the rest of the site sells on a
 * monthly quote (lib/offer.ts): its price, term and credits are never that
 * offer's, and a visitor it does not fit is sent to that one.
 * Never add guarantees, capacity, sending volume, Slack, SLAs, integration
 * counts, bespoke terms or results here. The hero H1 is François's,
 * verbatim (October 18, 2026). Since November 5, 2026 the hero holds the demo
 * film and the "Book a demo" card (WG_BOOK, the White Glove campaign's ask)
 * where the order ticket was. The offer always leads with the
 * Custom GTM Brain.
 */

export const WG_PRICE = formatDollars(WHITE_GLOVE_MONTHLY_DOLLARS);
export const WG_TERM = `${WHITE_GLOVE_INITIAL_MONTHS}-month initial commitment, then month to month.`;

/** For a visitor White Glove does not fit: the general offer, never a price. */
const EXPLORE = {
  title: "Explore Pancake for your team",
  body: "Talk to us about your data and the workflows you want to run.",
} as const;

export const WG_META = {
  title: "Pancake White Glove: managed outbound by our team",
  ogTitle: "Pancake White Glove: we build your outbound machine.",
  // <= 155 characters so search results show the price (it was 175, cut before it).
  description: `Managed outbound. Our team builds your GTM Brain and Plays and runs them with you, with weekly office hours. ${WG_PRICE} a month.`,
};

export const WG_HERO = {
  title: "We build your outbound machine.",
  /** the same title in two lines, broken where the homepage H1 breaks */
  lines: ["We build your", "outbound machine."],
  lede: "White Glove is managed outbound. Our team builds your custom GTM Brain and runs your Plays with you, on unlimited credits.",
};

/**
 * The hero's "Book a demo" card (WgBookDemo.tsx): a work email and three
 * questions (the campaign's ask, 2026-11-05) plus /demo's budget question
 * (2026-11-08), then the demo call's calendar, François's
 * review queue or the general demo (lib/white-glove-demo.ts says who goes where).
 * The price and term sit in the lede: the card books a paid service. The call
 * is /demo's since 2026-12-02, so its length comes from lib/booking.ts.
 */
export const WG_BOOK = {
  title: "Book a demo",
  lede: `${DEMO_CALL.minutes} minutes with our team. White Glove is ${WG_PRICE} a month, ${WHITE_GLOVE_INITIAL_MONTHS} months minimum.`,
  email: { label: "Work email", placeholder: "you@company.com" },
  size: { label: "Company size" },
  country: { label: "Country", list: "Countries", empty: "No country matches. Try another spelling." },
  gtm: { legend: "Do you have a GTM team?", hint: "Sales, growth or GTM engineers.", yes: "Yes", no: "Not yet" },
  /** /demo's White Glove budget question (2026-11-08): it gates the calendar */
  budget: {
    label: `Does ${WG_PRICE} a month work for you?`,
    yes: "Yes, it works for us",
    approval: "I need internal approval",
    no: "Not in our budget",
  },
  select: "Select",
  submit: "Book a demo",
  sending: "Sending…",
  fine: "Work email only. Your answers prepare the call.",
  errors: {
    personal: "Use your work email. Personal addresses can't book a demo.",
    failed: "Something went wrong. Please try again.",
    timeout: "That took too long. Please try again.",
  },
  booking: {
    title: "Pick a time",
    lede: `${DEMO_CALL.minutes} minutes on video with our team.`,
    frameTitle: "White Glove demo calendar",
    stuckBefore: "Calendar not loading? ",
    stuckLink: "Open it in a new tab",
    stuckAfter: ".",
  },
  booked: { title: "You're booked.", body: "The invite is in your inbox. See you on the call." },
  review: {
    title: "Thanks. We'll be in touch.",
    body: "Our team reads every request and emails you a booking link if White Glove fits.",
  },
  /** the answer of a team of 1 or 2, or with no budget for it (the `self_serve` route) */
  explore: { title: `${EXPLORE.title}.`, body: EXPLORE.body, cta: "Book a demo" },
} as const;

export const WG_GET = {
  title: "What you get.",
  lede: "Your outbound, built by our team and run with you.",
  items: [
    {
      tone: "brain",
      title: "Custom GTM Brain setup",
      body: "Your ICP, personas, competitors and voice, set up for your market.",
    },
    {
      tone: "engineer",
      title: "Dedicated GTM engineer",
      body: "One engineer from our team builds your machine and runs it with you.",
    },
    {
      tone: "plays",
      title: "Unlimited Plays",
      body: "Signal-based Plays that act on funding rounds, open roles, tech stacks and posts.",
    },
    {
      tone: "sequences",
      title: "Outreach sequences",
      body: "Messages for each Play, written for your buyers in your voice.",
    },
    {
      tone: "credits",
      title: "Unlimited Pancake credits",
      body: "Every search your Plays run is covered. No credit level to pick.",
    },
    {
      tone: "office",
      title: "Weekly GTM office hour",
      body: "One hour every week with our team to review your Plays.",
    },
  ],
} as const;

export const WG_PRICE_PANEL = {
  title: "One price for managed outbound.",
  name: "White Glove",
  caption: "per month, unlimited Pancake credits included",
  terms: [
    `${WHITE_GLOVE_INITIAL_MONTHS}-month initial commitment`,
    "Then month to month",
    "For companies of any size",
  ],
  cta: "Book a demo",
  /** beside it, the offer the rest of the site sells */
  alt: { name: EXPLORE.title, body: EXPLORE.body, cta: "See pricing" },
};

export const WG_FAQ = {
  title: "White Glove questions.",
  items: [
    {
      q: "What does White Glove cost?",
      a: `${WG_PRICE} a month, with unlimited Pancake credits. The first ${WHITE_GLOVE_INITIAL_MONTHS} months are an initial commitment. After that it runs month to month.`,
    },
    {
      q: "Can I cancel?",
      a: `Yes, once the ${WHITE_GLOVE_INITIAL_MONTHS}-month initial commitment ends. From then on White Glove is month to month.`,
    },
    {
      q: "Who is White Glove for?",
      a: "Companies of any size that want our team to build their outbound machine and run it with them.",
    },
    {
      q: "Is it the same as Pancake Forward Deployed?",
      a: "Yes. White Glove and Pancake Forward Deployed are two names for the same paid service.",
    },
    {
      q: "How is it different from the GTM warehouse?",
      a: "White Glove is managed outbound: a dedicated GTM engineer builds your Plays and runs them with you. The GTM warehouse is a separate offer, on a monthly quote: Pancake maintains your account data and your Brain, for your team and its agents.",
    },
    {
      q: "How do I start?",
      a: "Book a demo at the top of this page: your work email and four questions. If White Glove fits, you pick a time with our team.",
    },
  ],
} as const;

export const WG_CTA = {
  title: "Hand us the build",
  body: "Our team builds your custom GTM Brain and your Plays, and meets you every week.",
  primary: "Book a demo",
  note: `${WG_PRICE} a month. ${WG_TERM}`,
};
