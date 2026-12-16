/** Where a fact comes from: the tool's own mark on its colour. The colours are the ones of the layers of
 *  the warehouse (base/layout.js): the CRM is orange, the product pink, the bills purple, what people
 *  said blue, the market green. Only tools the product connects, and only for what it reads there:
 *  who read a page is RB2B (Google Analytics gives totals by day, never people). */
export const SOURCES = {
  hubspot: { name: "HubSpot", src: "/lp/vendor-logos/hubspot.svg", tone: "yellow" },
  stripe: { name: "Stripe", src: "/lp-scheme/stripe.svg", tone: "purple" },
  posthog: { name: "PostHog", src: "/lp/vendor-logos/posthog.svg", tone: "pink" },
  rb2b: { name: "RB2B", src: "/lp/vendor-logos/rb2b.svg", tone: "pink" },
  gong: { name: "Gong", src: "/lp/vendor-logos/gong.svg", tone: "blue" },
  intercom: { name: "Intercom", src: "/lp/vendor-logos/intercom.svg", tone: "blue" },
  lemlist: { name: "lemlist", src: "/lp/vendor-logos/lemlist.svg", tone: "blue" },
  mailchimp: { name: "Mailchimp", src: "/lp/vendor-logos/mailchimp.svg", tone: "blue" },
  slack: { name: "Slack", src: "/integrations/slack.svg", tone: "blue" },
  market: { name: "The market", src: "/lp-scheme/piece/fresh-tam.webp", tone: "green" },
  agent: { name: "Your agent", src: "/lp-scheme/piece/robot.webp", tone: "blue" },
} as const;
export type SourceId = keyof typeof SOURCES;

export function SourceMark({ from }: { from: SourceId }) {
  const { name, src } = SOURCES[from];
  return (
    <span className="hs-mark" data-from={from}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the tool's own mark */}
      <img src={src} alt={name} width={20} height={20} />
    </span>
  );
}

/** the marks of the example companies, which do not exist: one shape each, in one of our colours */
const SHAPES = [
  "M24 5a19 19 0 1 0 19 19H24z",
  "M24 4l10 10-10 10L14 14zM34 24l10 10-10 10-10-10zM14 24l10 10-10 10L4 34z",
  "M6 42V24a18 18 0 0 1 36 0v18H31V24a7 7 0 0 0-14 0v18z",
  "M24 4l5.5 14.5L44 24l-14.5 5.5L24 44l-5.5-14.5L4 24l14.5-5.5z",
  "M5 24a19 19 0 0 1 38 0zM5 28h38a19 19 0 0 1-38 0z",
  "M9 8h12v32H9a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3zM27 8h12a3 3 0 0 1 3 3v10H27zM27 27h15v10a3 3 0 0 1-3 3H27z",
];
const INKS = ["--lp-green-30", "--lp-purple-40", "--lp-yellow-40", "--lp-pink-40", "--lp-blue-40"];
/** in this order, the ones that stand together never look the same */
const COMPANIES = [
  ...["Northwind Labs", "Orbit Freight", "Kestrel AI", "Harborline", "Oakfield Group", "Pinecrest Bio", "Altamar Bank", "Ironbridge", "Bluepeak"],
  ...["Larkfield Systems", "Thornbury Labs", "Redwater Cloud", "Meridian Bank", "Solara Retail", "Atlas Mobility"],
];
const markOf = (name: string) => {
  const n = Math.max(0, COMPANIES.indexOf(name));
  return { shape: SHAPES[n % SHAPES.length], ink: INKS[n % INKS.length] };
};
export function CompanyMark({ name }: { name: string }) {
  const { shape, ink } = markOf(name);
  return (
    <svg className="hs-co" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill={`var(${ink})`}>
      <path d={shape} />
    </svg>
  );
}
/** the same as a picture, for the scenes: `on` is an element of the page, which has the colours */
export function companyPicture(name: string, on: Element) {
  const { shape, ink } = markOf(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path d="${shape}" fill="${getComputedStyle(on).getPropertyValue(ink).trim()}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
