import type { ReactNode } from "react";

import { COMPANIES, isCompany, type Company, type Letter } from "./data";

/** What an agent reads, by the name a team has for it: a tool, with its own mark, or a kind of news, with a
 *  small drawing. Only what the product connects or brings, and only for what it reads there: who read a
 *  page is RB2B (Google Analytics gives totals by day, never people). */
const ALL = {
  hubspot: { name: "HubSpot", src: "/lp/vendor-logos/hubspot.svg" },
  gong: { name: "Gong", src: "/lp/vendor-logos/gong.svg" },
  intercom: { name: "Intercom", src: "/lp/vendor-logos/intercom.svg" },
  mailchimp: { name: "Mailchimp", src: "/lp/vendor-logos/mailchimp.svg" },
  posthog: { name: "PostHog", src: "/lp/vendor-logos/posthog.svg" },
  rb2b: { name: "RB2B", src: "/lp/vendor-logos/rb2b.svg" },
  stripe: { name: "Stripe", src: "/lp-scheme/stripe.svg" },
  luma: { name: "Luma", src: "/lp/vendor-logos/luma.svg" },
  /** the news, from the data providers that come with Pancake. Somebody and an arrow, a briefcase, a bank
      note, a paper, two people, a heart */
  changes: { name: "Job changes", line: "M5.6 7.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M1.8 13.2a3.9 3.9 0 0 1 7.6 0M10.4 7h4.2M12.7 5l2 2-2 2" },
  hiring: { name: "Job posts", line: "M3.2 5h9.6A1.2 1.2 0 0 1 14 6.2v5.6a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 11.8V6.2A1.2 1.2 0 0 1 3.2 5M5.8 5V3.8A.8.8 0 0 1 6.6 3h2.8a.8.8 0 0 1 .8.8V5M2 8.8h12" },
  funding: { name: "Funding news", line: "M2.8 4h10.4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M8 9.7a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4M4.2 8h.1M11.7 8h.1" },
  news: { name: "Company news", line: "M2 3.2h9.4v8.6a1.2 1.2 0 0 0 1.2 1.2H3.2A1.2 1.2 0 0 1 2 11.8zM11.4 6H14v5.8a1.3 1.3 0 0 1-2.6 0M4.4 5.8h4.6M4.4 8.2h4.6M4.4 10.6h2.8" },
  size: { name: "Headcount", line: "M5.8 7.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M1.8 13.2a4 4 0 0 1 8 0M10.4 3.2a2.1 2.1 0 0 1 0 4M12 9.5a4 4 0 0 1 2.3 3.7" },
  posts: { name: "Social posts", line: "M8 13.3C4.6 11 2 8.8 2 6.2a3.1 3.1 0 0 1 6-1.1 3.1 3.1 0 0 1 6 1.1C14 8.8 11.4 11 8 13.3z" },
  /** where your agent works, and nothing comes from */
  lemlist: { name: "lemlist", src: "/lp/vendor-logos/lemlist.svg" },
  slack: { name: "Slack", src: "/integrations/slack.svg" },
} satisfies Record<string, Source>;
type Source = { name: string } & ({ src: string; line?: undefined } | { line: string; src?: undefined });
export type SourceId = keyof typeof ALL;
export const SOURCES: Record<SourceId, Source> = ALL;

/** `named`: its name is written beside it. `first`: it is on the first screen, so it loads with the page */
export function SourceMark({ from, named, first }: { from: SourceId; named?: boolean; first?: boolean }) {
  const { name, src, line } = SOURCES[from];
  return (
    <span className="hs-mark" data-from={from}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- the tool's own mark
        <img src={src} alt={named ? "" : name} width={20} height={20} loading={first ? undefined : "lazy"} />
      ) : (
        <svg viewBox="0 0 16 16" {...(named ? { "aria-hidden": true } : { role: "img", "aria-label": name })} focusable="false">
          <path d={line} />
        </svg>
      )}
    </span>
  );
}

/** What an agent reads for a job, each by its name, after the words of the sentence it ends */
export function Reads({ of, className, busy, first, children }: { of: readonly SourceId[]; className: string; busy?: boolean; first?: boolean; children: ReactNode }) {
  return (
    <p className={className} data-busy={busy ? "" : undefined}>
      <span>{children}</span>
      {of.map((from) => (
        <b key={from}>
          <SourceMark from={from} named first={first} />
          {SOURCES[from].name}
        </b>
      ))}
    </p>
  );
}

/** a drawing as a picture, for the scenes: `on` is an element of the page, which has the colours */
const picture = (view: number, inside: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 ${view} ${view}">${inside}</svg>`)}`;
const inkOf = (on: Element, name: string) => getComputedStyle(on).getPropertyValue(name).trim();
export const sourcePicture = ({ src, line }: Source, on: Element) =>
  src ?? picture(16, `<path d="${line}" fill="none" stroke="${inkOf(on, "--lp-text")}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`);

const letter = ([word, pastel]: Letter, ink: (name: string) => string, font: string) => ({
  tile: { x: 2, y: 2, width: 44, height: 44, rx: 13, fill: ink(pastel) },
  word: { x: 24, y: 34, textAnchor: "middle" as const, fontSize: 29, fontWeight: 700, fontFamily: font, fill: ink("--lp-text") },
  text: word,
});
/** the letter of a company that is gone, on its tile: what goes in an svg of 48 by 48 */
export const LetterTile = ({ of }: { of: Letter }) => {
  const { tile, word, text } = letter(of, (name) => `var(${name})`, "var(--lp-font-cond)");
  return (
    <>
      <rect {...tile} />
      <text {...word}>{text}</text>
    </>
  );
};
/** a company of the examples, by its own mark. Its name is written beside it */
export function CompanyMark({ name }: { name: string }) {
  const mark = isCompany(name) ? COMPANIES[name] : undefined;
  if (!mark) return null;
  return typeof mark === "string" ? (
    // eslint-disable-next-line @next/next/no-img-element -- the company's own mark
    <img className="hs-co" src={mark} alt="" width={48} height={48} loading="lazy" decoding="async" />
  ) : (
    <svg className="hs-co" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <LetterTile of={mark} />
    </svg>
  );
}
/** the same, as a picture for the scenes */
export const companyPicture = (name: Company, on: Element) => {
  const mark: string | Letter = COMPANIES[name];
  if (typeof mark === "string") return mark;
  const { tile, word, text } = letter(mark, (ink) => inkOf(on, ink), "Arial, Helvetica, sans-serif");
  return picture(48, `<rect x="${tile.x}" y="${tile.y}" width="${tile.width}" height="${tile.height}" rx="${tile.rx}" fill="${tile.fill}"/><text x="${word.x}" y="${word.y}" text-anchor="middle" font-size="${word.fontSize}" font-weight="700" font-family="${word.fontFamily}" fill="${word.fill}">${text}</text>`);
};
