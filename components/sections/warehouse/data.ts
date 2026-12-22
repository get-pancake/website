/**
 * The marks the homepage scheme shows. A named company carries only the visitor's own example data,
 * never a size, a date or a fact of theirs; nobody is named.
 */

const I = "/integrations";
const V = "/lp/vendor-logos";
const S = "/lp/signal-logos";

/** where the data comes from */
export const MARKS = {
  hubspot: { name: "HubSpot", src: `${V}/hubspot.svg` },
  salesforce: { name: "Salesforce", src: `${I}/salesforce.svg` },
  attio: { name: "Attio", src: `${V}/attio.svg` },
  posthog: { name: "PostHog", src: `${V}/posthog.svg` },
  analytics: { name: "Google Analytics", src: `${V}/google-analytics.svg` },
  stripe: { name: "Stripe", src: "/lp-scheme/stripe.svg" },
  crunchbase: { name: "Crunchbase", src: `${S}/crunchbase.svg` },
  indeed: { name: "Indeed", src: `${S}/indeed.svg` },
  g2: { name: "G2", src: `${S}/g2.svg` },
  similarweb: { name: "Similarweb", src: `${S}/similarweb.svg` },
} as const;
export type MarkId = keyof typeof MARKS;

/** the companies' own marks */
export const CO = {
  Linear: `${I}/linear.svg`,
  Notion: `${I}/notion.svg`,
  Supabase: `${I}/supabase.svg`,
  Webflow: `${I}/webflow.svg`,
  Framer: `${I}/framer.svg`,
  Brex: `${I}/brex.svg`,
  Airtable: `${I}/airtable.svg`,
  Miro: `${I}/miro.svg`,
  Loom: `${I}/loom.svg`,
  Perplexity: `${I}/perplexity.svg`,
  Figma: `${I}/figma.svg`,
  Vercel: `${I}/vercel.svg`,
  Intercom: `${I}/intercom.svg`,
  Mixpanel: `${I}/mixpanel.svg`,
} as const;
export type Company = keyof typeof CO;

/** the layers of the warehouse, from the top: the names and the colours of its picture (Base.tsx), and
    what each use case takes of them (UseCases.tsx) */
export type Layer = "crm" | "product" | "billing" | "market";
export const LAYERS: Record<Layer, { name: string; tone: string }> = {
  crm: { name: "CRM", tone: "var(--lp-yellow-30)" },
  product: { name: "Product", tone: "var(--lp-pink-30)" },
  billing: { name: "Billing", tone: "var(--lp-purple-30)" },
  market: { name: "Market data", tone: "var(--lp-green-20)" },
};
