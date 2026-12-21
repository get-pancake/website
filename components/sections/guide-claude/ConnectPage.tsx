import { Fragment, type ReactNode } from "react";

import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import {
  CONNECT_CLIENTS,
  CONNECT_SHARED,
  connectOthers,
  type ConnectClient,
  type ConnectClientId,
  type Inline,
} from "@/components/sections/guide-claude/connect-copy";
import { STEP_ASK } from "@/components/sections/guide-claude/guide-prompts";
import { CopyBlock, HeroArt, Prompts, Step, WhySection } from "@/components/sections/guide-claude/GuidePage";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { BlockHead } from "@/components/sections/warehouse/Rows";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

/**
 * A connect page (/chatgpt, /codex), linked from the footer's Features column (2026-10-17). A
 * how-to (founder: "simples et expliquer les guidelines clairement et efficacement"; connect-copy.ts):
 *
 *   nav → H1 + one line → one connector per tool or one warehouse (WhySection, 2026-12-21) → Four steps
 *   (#setup: the guide's step rows and copy blocks, Book a demo in step 01; Start free until 2026-12-01)
 *   → Then ask (three prompts, the other clients) → the site's closing card → footer.
 *
 * The /for kit and the guide's sheet (.lp-vx, .lp-guide: step rows, copy blocks) on the homepage's grid
 * (.lp-wide: warehouse/rows.css). Client islands: the copy buttons and the Book a demo pill, which keeps
 * the guide's allow-listed analytics id (call_guide_claude_hero); page_path tells the pages apart.
 * Structured data: WebPage + BreadcrumbList (Home → this page) + HowTo (the four steps).
 */
export function ConnectPage({ id }: { id: ConnectClientId }) {
  const c = CONNECT_CLIENTS[id];
  return (
    <main className="lp lp-vx lp-wide lp-guide lp-connect">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(connectJsonLd(c)) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      <LpNav />
      <section id="main-content" tabIndex={-1} className="vx-hero gd-hero gd-hero--art" aria-labelledby="gd-hero-title">
        <div className="vx-col">
          <div className="gd-hero__text">
            <h1 id="gd-hero-title" className="vx-hero__title gd-hero__title">
              {c.h1}
            </h1>
            <p className="vx-hero__lede">{vxNoWidow(c.lede)}</p>
            <p className="vx-hero__lede gd-hero__setup">{CONNECT_SHARED.setup}</p>
            <div className="lp-hero-btns vx-hero__btns gd-hero__btns">
              <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_guide_claude_hero">
                {CONNECT_SHARED.demoButton}
              </LpFxLink>
              <LpFxLink href="#setup" className="lp-btn--tinted lp-btn--demo">
                {CONNECT_SHARED.stepsButton}
              </LpFxLink>
            </div>
          </div>
          <HeroArt still="account" />
        </div>
      </section>
      <WhySection ai={c.name} />
      <section id="setup" className="vx-sec gd-setup" aria-labelledby="gd-setup-title">
        <div className="vx-col">
          <BlockHead id="gd-setup-title" title={CONNECT_SHARED.steps.h2} />
          <ol className="gd-steps">
            {c.steps.map((s, i) => (
              <Step key={s.title} num={String(i + 1).padStart(2, "0")} title={s.title}>
                {s.parts.map((part, at) => (Array.isArray(part) ? <p key={at}>{rich(part)}</p> : <CopyBlock key={part.id} {...part} />))}
                {s.demoButton ? (
                  <p className="cn-start">
                    <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_guide_claude_hero">
                      {CONNECT_SHARED.demoButton}
                    </LpFxLink>
                  </p>
                ) : null}
              </Step>
            ))}
          </ol>
        </div>
      </section>
      <section className="vx-sec" aria-labelledby="cn-prompts-title">
        <div className="vx-col">
          <BlockHead id="cn-prompts-title" title={CONNECT_SHARED.prompts.h2} line={STEP_ASK.intro} />
          <div className="cn-prompts">
            <Prompts />
          </div>
          <p className="cn-others">
            {CONNECT_SHARED.others.lead}{" "}
            {connectOthers(c.id).map((o, i) => (
              <Fragment key={o.href}>
                {i > 0 ? " · " : null}
                <a className="lp-textlink" href={o.href}>
                  {o.label}
                </a>
              </Fragment>
            ))}
          </p>
        </div>
      </section>
      <LpCta />
      <LpFooter />
    </main>
  );
}

/** Inline copy → text, <strong> (a button or menu name) and <code> (what you type). */
function rich(parts: Inline[]): ReactNode {
  return parts.map((p, i) =>
    typeof p === "string" ? (
      <Fragment key={i}>{p}</Fragment>
    ) : "b" in p ? (
      <strong key={i}>{p.b}</strong>
    ) : (
      <code key={i}>{p.code}</code>
    ),
  );
}

const plain = (parts: Inline[]) => parts.map((p) => (typeof p === "string" ? p : "b" in p ? p.b : p.code)).join("");

function connectJsonLd(c: ConnectClient) {
  const url = `${SITE_ORIGIN}${c.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: c.meta.ogTitle,
        description: c.meta.description,
        inLanguage: "en-US",
        isPartOf: { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, name: "Pancake", url: SITE_ORIGIN },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        mainEntity: { "@id": `${url}#howto` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: CONNECT_SHARED.crumbHome, item: SITE_ORIGIN },
          { "@type": "ListItem", position: 2, name: c.meta.crumbPage, item: url },
        ],
      },
      {
        "@type": "HowTo",
        "@id": `${url}#howto`,
        name: c.h1,
        description: c.lede,
        step: c.steps.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.title,
          text: s.parts.map((part) => (Array.isArray(part) ? plain(part) : part.text)).join(" "),
          url: `${url}#setup`,
        })),
      },
    ],
  };
}
