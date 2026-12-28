import type { IconType } from "react-icons";
import { FaDiscord, FaInstagram, FaLinkedin, FaTiktok } from "react-icons/fa6";
import { SiX, SiYoutube } from "react-icons/si";

import { COMPARE_PATH, COMPARISONS, comparePath } from "@/components/sections/compare/compare-data";
import { LpNewsletter } from "./LpNewsletter";
import { CONNECT_PATHS } from "@/components/sections/guide-claude/connect-copy";
import { GUIDE_PATH } from "@/components/sections/guide-claude/guide-copy";
import { LpYcBadge } from "@/components/sections/landing-v3/LpYcBadge";
import { PRODUCT_PATH } from "@/components/sections/warehouse/product/words";
import { linksOfUseCases } from "@/components/sections/warehouse/use-cases/data";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SUPPORT_PATH } from "@/lib/contact";
import { PRICING_PATH } from "@/lib/offer";

type FootLink = { label: string; href: string; external?: boolean; analyticsId?: string };

/** A column of names on a computer, a row of marks at the foot of a phone's footer. */
const SOCIAL: (FootLink & { Mark: IconType })[] = [
  { label: "X", href: "https://x.com/pancakegtm", external: true, Mark: SiX },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/pancake", external: true, Mark: FaLinkedin },
  { label: "Discord", href: "https://discord.gg/brJ99Up6ym", external: true, Mark: FaDiscord },
  { label: "YouTube", href: "https://www.youtube.com/@pancakegtm", external: true, Mark: SiYoutube },
  { label: "TikTok", href: "https://www.tiktok.com/@pancakegtm", external: true, Mark: FaTiktok },
  { label: "Instagram", href: "https://www.instagram.com/get.pancake", external: true, Mark: FaInstagram },
];

/** Since 2026-12-16 the use cases have their column, as they have their menu. The industries
 *  are online and out of the footer. Since 2026-12-28 so do the comparisons, each by the name of the
 *  other tool: a page that no link leads to is a page nobody finds, Google included. */
const COLUMNS: { id: string; title: string; links: FootLink[] }[] = [
  {
    id: "product",
    title: "Product",
    links: [
      { label: "How it works", href: PRODUCT_PATH },
      { label: "Pricing", href: PRICING_PATH },
      { label: "Build vs. buy", href: COMPARE_PATH },
      // "Sign in" left on 2026-12-14 with every sign-in flow (LpNav)
    ],
  },
  {
    id: "features",
    title: "Works with",
    links: [
      // one page per AI client (Claude's is the guide, which covers Claude Code too)
      { label: "Claude", href: GUIDE_PATH },
      { label: "ChatGPT", href: CONNECT_PATHS.chatgpt },
      { label: "Codex", href: CONNECT_PATHS.codex },
    ],
  },
  { id: "use-cases", title: "Use cases", links: linksOfUseCases() },
  { id: "compare", title: "Compare", links: COMPARISONS.map((c) => ({ label: c.competitor, href: comparePath(c) })) },
  {
    id: "company",
    title: "Company",
    links: [
      // The team and the company facts live on /careers until /about exists.
      { label: "About", href: "/careers#team" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Research", href: "/research" },
      { label: "Affiliate program", href: "https://partners.dub.co/pancake-ai", external: true },
      // Same tab: /demo (François, 2026-09-16), no longer the Calendly form.
      { label: "Talk to sales", href: DEMO_PAGE_PATH },
      { label: "Contact", href: SUPPORT_PATH },
    ],
  },
  { id: "social", title: "Social", links: SOCIAL },
];

function FootLinks({ links }: { links: FootLink[] }) {
  return links.map((link) =>
    link.external ? (
      <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>
    ) : (
      <a key={link.label} href={link.href} data-analytics-id={link.analyticsId}>
        {link.label}
      </a>
    ),
  );
}

/**
 * Two layouts, and footer.css shows one: the columns from 768 up, the folding rows on a phone
 * (2026-12-16). Each is written in the order it is seen, so Tab and a screen reader follow the eye;
 * the hidden one is out of their reach.
 */
export function LpFooter() {
  return (
    <footer className="lp-foot">
      <LpNewsletter />
      <div className="lp-foot-frame">
        <div className="lp-foot-brand">
          <img
            className="lp-foot-logo"
            src="/lp/lp-footer-logo.svg"
            alt=""
            width={239.672}
            height={116.755}
          />
          <LpYcBadge placement="footer" />
          <p className="lp-foot-lines">
            © 2026 Pancake
            <br />
            San Francisco, CA
          </p>
          <p className="lp-foot-legal">
            <a href="/privacy">Privacy</a> • <a href="/terms">Terms</a>
          </p>
        </div>
        <nav className="lp-foot-cols" aria-label="Footer">
          {COLUMNS.map((col) => (
            /* labelled groups (2026-10-07), like the phone sheet's: a screen
               reader hears which column a link belongs to */
            <div
              key={col.id}
              className="lp-foot-col"
              data-col={col.id}
              role="group"
              aria-labelledby={`lp-foot-h-${col.id}`}
            >
              <p className="lp-foot-head" id={`lp-foot-h-${col.id}`}>
                {col.title}
              </p>
              <div className="lp-foot-links">
                <FootLinks links={col.links} />
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="lp-foot-phone">
        <img
          className="lp-foot-logo"
          src="/lp/lp-footer-logo.svg"
          alt=""
          width={239.672}
          height={116.755}
        />
        <nav className="lp-foot-rows" aria-label="Footer">
          {COLUMNS.filter((col) => col.id !== "social").map((col) => (
            <details key={col.id}>
              <summary>
                {col.title}
                <span className="lp-foot-plus" aria-hidden="true" />
              </summary>
              <div className="lp-foot-fold">
                <FootLinks links={col.links} />
              </div>
            </details>
          ))}
        </nav>
        <LpNewsletter />
        <LpYcBadge placement="footer" />
        <p className="lp-foot-line">
          {"© 2026 Pancake · San Francisco, CA · "}
          <a href="/privacy">Privacy</a>
          {" · "}
          <a href="/terms">Terms</a>
        </p>
        <div className="lp-foot-social" role="group" aria-label="Social">
          {SOCIAL.map(({ label, href, Mark }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
              <Mark aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
