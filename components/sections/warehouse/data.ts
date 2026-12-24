/**
 * The marks the pages about the warehouse show: the tools the data comes from, and the companies of the
 * examples. Nobody is named: a person goes by their role.
 */

const I = "/integrations";
const V = "/lp/vendor-logos";
const S = "/lp/signal-logos";

/** where the data comes from */
export const MARKS = {
  hubspot: { name: "HubSpot", src: `${V}/hubspot.svg` },
  salesforce: { name: "Salesforce", src: `${I}/salesforce.svg` },
  attio: { name: "Attio", src: `${V}/attio.svg` },
  gong: { name: "Gong", src: `${V}/gong.svg` },
  intercom: { name: "Intercom", src: `${V}/intercom.svg` },
  posthog: { name: "PostHog", src: `${V}/posthog.svg` },
  analytics: { name: "Google Analytics", src: `${V}/google-analytics.svg` },
  stripe: { name: "Stripe", src: "/lp-scheme/stripe.svg" },
  crunchbase: { name: "Crunchbase", src: `${S}/crunchbase.svg` },
  indeed: { name: "Indeed", src: `${S}/indeed.svg` },
  g2: { name: "G2", src: `${S}/g2.svg` },
  similarweb: { name: "Similarweb", src: `${S}/similarweb.svg` },
} as const;
export type MarkId = keyof typeof MARKS;

/**
 * The companies of the examples, all of them here: the homepage's pictures, the use case pages, the Product
 * page. Real ones that everybody knows, never an invented name (2026-12-23), a customer, or a tool Pancake
 * connects. What is said about them is an example, with no small print under it; a funding round is a true one.
 * What no company would want said of it (it goes quiet, it closes, it is sold) is about one that is gone. It
 * has no logo to show: its letter stands for it, on one of the pastels, as in a CRM.
 */
const C = "/lp-scheme/co";
export const COMPANIES = {
  Airbnb: `${C}/airbnb.svg`,
  Coinbase: `${C}/coinbase.svg`,
  Discord: `${I}/discord.svg`,
  Dropbox: `${I}/dropbox.svg`,
  Figma: `${I}/figma.svg`,
  Instacart: `${C}/instacart.svg`,
  Lovable: `${C}/lovable.svg`,
  Netflix: `${C}/netflix.svg`,
  Perplexity: `${I}/perplexity.svg`,
  Reddit: `${I}/reddit.svg`,
  Replit: `${C}/replit.svg`,
  Shopify: `${I}/shopify.svg`,
  Spotify: `${C}/spotify.svg`,
  Twitch: `${C}/twitch.svg`,
  Vercel: `${I}/vercel.svg`,
  /** the ones that are gone */
  Blockbuster: ["B", "--lp-blue-20"],
  Netscape: ["N", "--lp-green-20"],
  Quibi: ["Q", "--lp-purple-20"],
} as const satisfies Record<string, string | Letter>;
/** `[letter, pastel]` */
export type Letter = readonly [letter: string, pastel: string];
export type Company = keyof typeof COMPANIES;
export const isCompany = (name: string): name is Company => Object.prototype.hasOwnProperty.call(COMPANIES, name);
