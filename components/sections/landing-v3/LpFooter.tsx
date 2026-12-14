import { COMPARE_PATH } from "@/components/sections/compare/compare-data";
import { LpNewsletter } from "./LpNewsletter";
import { CONNECT_PATHS } from "@/components/sections/guide-claude/connect-copy";
import { GUIDE_PATH } from "@/components/sections/guide-claude/guide-copy";
import { PLAYS_PATH } from "@/components/sections/plays/plays-copy";
import { SIGNAL_PAGE_ORDER, SIGNAL_PAGES } from "@/components/sections/plays/plays-signals";
import { LpYcBadge } from "@/components/sections/landing-v3/LpYcBadge";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { SUPPORT_PATH } from "@/lib/contact";
import { APP_ORIGIN } from "@/lib/site-config.mjs";

type FootLink = { label: string; href: string; external?: boolean; analyticsId?: string };

const COLUMNS: { id: string; title: string; links: FootLink[] }[] = [
  {
    id: "product",
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Example Plays", href: PLAYS_PATH },
      { label: "Pricing", href: "/pricing" },
      { label: "Industries", href: "/for" },
      { label: "Sign in", href: APP_ORIGIN, analyticsId: "signin_footer" },
    ],
  },
  {
    id: "features",
    title: "Features",
    links: [
      // one page per AI client (Claude's is the guide, which covers Claude Code too)
      { label: "Connect Claude", href: GUIDE_PATH },
      { label: "Connect ChatGPT", href: CONNECT_PATHS.chatgpt },
      { label: "Connect Codex", href: CONNECT_PATHS.codex },
      // one page per way a Play finds companies (plays-signals.ts)
      ...SIGNAL_PAGE_ORDER.map((id) => ({ label: SIGNAL_PAGES[id].footerLabel, href: SIGNAL_PAGES[id].path })),
    ],
  },
  {
    id: "warehouse",
    title: "Warehouse",
    links: [
      { label: "See it in action", href: "/#examples" },
      { label: "Account history", href: "/#how-it-works" },
      { label: "Business rules", href: "/#brain" },
      { label: "Build vs. buy", href: COMPARE_PATH },
    ],
  },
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
  {
    id: "social",
    title: "Social",
    links: [
      { label: "X", href: "https://x.com/pancakegtm", external: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/pancake", external: true },
      { label: "Discord", href: "https://discord.gg/brJ99Up6ym", external: true },
      { label: "YouTube", href: "https://www.youtube.com/@pancakegtm", external: true },
      { label: "TikTok", href: "https://www.tiktok.com/@pancakegtm", external: true },
      { label: "Instagram", href: "https://www.instagram.com/get.pancake", external: true },
    ],
  },
];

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
                {col.links.map((link) =>
                  link.external ? (
                    <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ) : (
                    <a key={link.label} href={link.href} data-analytics-id={link.analyticsId}>
                      {link.label}
                    </a>
                  ),
                )}
              </div>
            </div>
          ))}
        </nav>
        {/* ≤767 only (CSS-gated): compact meta line replacing lines + legal. */}
        <p className="lp-foot-line">
          {"© 2026 Pancake · San Francisco, CA · "}
          <a href="/privacy">Privacy</a>
          {" · "}
          <a href="/terms">Terms</a>
        </p>
      </div>
    </footer>
  );
}
