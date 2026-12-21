import type { ReactNode } from "react";

import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFxLink } from "@/components/sections/landing-v3/LpFxButton";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { GuideClientTabs, type GuideTab } from "@/components/sections/guide-claude/GuideClientTabs";
import { GuideCopyButton } from "@/components/sections/guide-claude/GuideCopyButton";
import {
  COPIED,
  COUPON,
  FAQ,
  FINAL,
  GUIDE_MD_PATH,
  GUIDE_META,
  GUIDE_PATH,
  GUIDE_ROWS,
  HERO,
  LOGO_SRC,
  PROMO_BAR,
  PROMO_CODE,
  SETUP,
  SKILLS,
  STEP_ACCOUNT,
  STEP_CONNECT,
  WHY,
  type ClientTabId,
} from "@/components/sections/guide-claude/guide-copy";
import { PROMPTS, STEP_ASK } from "@/components/sections/guide-claude/guide-prompts";
import { OneWarehouse } from "@/components/sections/compare/OneWarehouse";
import { BlockHead, More, Rows } from "@/components/sections/warehouse/Rows";
import { vxNoWidow } from "@/components/sections/verticals/vx-text";
import { DEMO_PAGE_PATH } from "@/lib/booking";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

/**
 * "Use Pancake in Claude": /claude, the guide the site links, and, with `offer`, /guides/claude,
 * the destination of the ManyChat DMs (most visitors: a phone, inside Instagram's in-app
 * browser). `offer` adds the PANCAKE20 pieces and nothing else: the promo bar, the hero coupon,
 * the code in the FAQ's cost answer and the closing note. Without it the page prints no code
 * anywhere (founder 2026-10-13; the two addresses: guide-copy.ts). Built on the /for page kit
 * (.lp-vx: the hero, the FAQ accordion) with the homepage's grid and titles (.lp-wide:
 * warehouse/rows.css), its nav, CTA card and footer; the guide's own pieces (promo bar, coupon,
 * copy blocks, client tabs, the .md card) live in app/_styles/guide-claude.css.
 *
 * Order: promo bar → nav → hero (coupon, Book a demo · Copy setup for your AI) → the picture rows
 * (warehouse/Rows.tsx) → one connector per tool or one warehouse (OneWarehouse, shared) → Set it up
 * (#setup: the .md card, steps 01–03) → Questions → final CTA → footer.
 *
 * Client islands: the copy buttons, the step 02 tabs — plus the nav/CTA islands every landing
 * page ships. The two Start free links (they passed utm_* on to the app) became Book a demo
 * links to /demo on 2026-12-01 (founders: new customers start with a demo).
 *
 * Structured data (audit 7.7, 2026-10-07): WebPage + BreadcrumbList (Home → this guide) +
 * FAQPage, the FAQ's Q/As verbatim (the cost answer stays visible-only, see FAQ in guide-copy).
 *
 * Step and CopyBlock are exported (2026-10-17) for the connect pages, /chatgpt and /codex
 * (ConnectPage): same step rows, same copy blocks.
 */
export function GuidePage({ markdown, offer = false }: { markdown: string; offer?: boolean }) {
  return (
    <main className={"lp lp-vx lp-wide lp-guide" + (offer ? " lp-guide--offer" : "")}>
      {/* the campaign page is noindex and canonical to the guide: the structured data is the guide's */}
      {offer ? null : (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(guideJsonLd()) }} />
      )}
      <LpFitVars />
      {offer ? <PromoBar /> : null}
      <LpNav />
      <Hero markdown={markdown} offer={offer} />
      <Rows rows={GUIDE_ROWS} />
      <WhySection ai="Claude" />
      <SetupSection markdown={markdown} />
      <FaqSection offer={offer} />
      <LpCta
        title={FINAL.title}
        body={FINAL.body}
        buttons={
          <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_guide_claude_final">
            {FINAL.cta}
          </LpFxLink>
        }
        note={offer ? FINAL.note : undefined}
      />
      <LpFooter />
    </main>
  );
}

function guideJsonLd() {
  const url = `${SITE_ORIGIN}${GUIDE_PATH}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: GUIDE_META.ogTitle,
        description: GUIDE_META.description,
        inLanguage: "en-US",
        // @id = the root layout's WebSite node, as on the comparison pages
        isPartOf: { "@type": "WebSite", "@id": `${SITE_ORIGIN}/#website`, name: "Pancake", url: SITE_ORIGIN },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: GUIDE_META.crumbHome, item: SITE_ORIGIN },
          { "@type": "ListItem", position: 2, name: GUIDE_META.crumbPage, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: FAQ.items
          .filter((f) => !("inJsonLd" in f && f.inJsonLd === false))
          .map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}

function PromoBar() {
  return (
    <aside className="gd-promo" aria-label="Offer">
      <p className="gd-promo__text">
        <span className="gd-promo__long">{PROMO_BAR.long}</span>
        <span className="gd-promo__short" aria-hidden="true">
          {PROMO_BAR.short}
        </span>
      </p>
      <GuideCopyButton
        text={PROMO_CODE}
        blockId="promo-code"
        label={PROMO_BAR.copy}
        ariaLabel={`Copy code ${PROMO_CODE}`}
        className="gd-copy--on-dark"
      />
    </aside>
  );
}

function Hero({ markdown, offer }: { markdown: string; offer: boolean }) {
  return (
    // the campaign page has its coupon where the picture is
    <section id="main-content" tabIndex={-1} className={"vx-hero gd-hero" + (offer ? "" : " gd-hero--art")} aria-labelledby="gd-hero-title">
      <div className="vx-col">
        <div className="gd-hero__text">
          <h1 id="gd-hero-title" className="vx-hero__title gd-hero__title">
            {HERO.title}
          </h1>
          <p className="vx-hero__lede">{vxNoWidow(HERO.lede)}</p>
          <p className="vx-hero__lede gd-hero__setup">{HERO.setup}</p>
          {offer ? <Coupon /> : null}
          <div className="lp-hero-btns vx-hero__btns gd-hero__btns">
            <LpFxLink href={DEMO_PAGE_PATH} className="lp-btn--demo" data-analytics-id="call_guide_claude_hero">
              {HERO.primary}
            </LpFxLink>
            <GuideCopyButton
              text={markdown}
              blockId="hero-setup-md"
              label={HERO.copySetup}
              copiedLabel={COPIED.mdLabel}
              copiedMs={COPIED.mdMs}
              className="gd-copy--pill"
            />
          </div>
        </div>
        {offer ? null : <HeroArt still="account" />}
      </div>
    </section>
  );
}

/** One of the site's own scenes, beside the title (guide-claude.css). Shared with ConnectPage and /compare. */
export function HeroArt({ still }: { still: "account" | "base" }) {
  // eslint-disable-next-line @next/next/no-img-element -- a still of the site's scene, already sized
  return <img className="gd-hero__art" src={`/lp-scheme/still/${still}-1280.webp`} alt="" width={1280} height={still === "base" ? 800 : 918} fetchPriority="high" />;
}

function Coupon() {
  return (
    <div className="gd-coupon">
      <div className="gd-coupon__deal">
        <p className="gd-coupon__big lp-display">{COUPON.big}</p>
        <p className="gd-coupon__sub">{COUPON.sub}</p>
      </div>
      <div className="gd-coupon__use">
        <p className="gd-coupon__line">{COUPON.line}</p>
        <div className="gd-coupon__code">
          <code id="gd-coupon-code">{PROMO_CODE}</code>
          <GuideCopyButton
            text={PROMO_CODE}
            blockId="hero-code"
            label={COUPON.copy}
            ariaLabel={`Copy code ${PROMO_CODE}`}
            selectTargetId="gd-coupon-code"
          />
        </div>
        <p className="gd-coupon__fine">{COUPON.fine}</p>
      </div>
    </div>
  );
}

/** the same question, with one connector per tool and with one warehouse. Shared with ConnectPage. */
export function WhySection({ ai }: { ai: string }) {
  return (
    <section className="vx-sec" aria-labelledby="gd-why-title">
      <div className="vx-col">
        <BlockHead id="gd-why-title" title={WHY.h2} line={WHY.line} />
        <OneWarehouse ai={ai} />
        <More {...WHY.more} />
      </div>
    </section>
  );
}

function SetupSection({ markdown }: { markdown: string }) {
  const { chat } = SETUP.aiCard;
  return (
    <section id="setup" className="vx-sec gd-setup" aria-labelledby="gd-setup-title">
      <div className="vx-col">
        <BlockHead id="gd-setup-title" title={SETUP.h2} />
        <div className="gd-card gd-md">
          <div className="gd-md__text">
            <h3 className="gd-card__title lp-display">{SETUP.aiCard.title}</h3>
            <p className="gd-md__body">{vxNoWidow(SETUP.aiCard.body)}</p>
            <div className="gd-md__btns">
              <GuideCopyButton
                text={markdown}
                blockId="setup-md"
                label={SETUP.aiCard.copy}
                copiedLabel={COPIED.mdLabel}
                copiedMs={COPIED.mdMs}
                className="gd-copy--pill gd-copy--dark"
              />
              <a className="gd-link" href={GUIDE_MD_PATH}>
                {SETUP.aiCard.view}
              </a>
            </div>
          </div>
          <div className="gd-md__chat" aria-hidden="true">
            <p className="gd-md__you">
              <span>{chat.file}</span>
              {chat.you}
            </p>
            <p className="gd-md__ai">
              {/* eslint-disable-next-line @next/next/no-img-element -- a small still */}
              <img src="/lp-scheme/piece/robot.webp" alt="" width={72} height={72} loading="lazy" decoding="async" />
              <span>{chat.ai}</span>
            </p>
          </div>
        </div>
        <p className="gd-byhand">{SETUP.byHand}</p>
        <ol className="gd-steps">
          <StepAccount />
          <StepConnect />
          <StepAsk />
        </ol>
      </div>
    </section>
  );
}

export function Step({ num, title, children }: { num: string; title: string; children: ReactNode }) {
  return (
    <li className="gd-step">
      <h3 className="gd-step__title">
        <span className="gd-step__num">{num}</span>
        <span aria-hidden="true"> · </span>
        <span className="vx-sr">. </span>
        {title}
      </h3>
      <div className="gd-step__body">{children}</div>
    </li>
  );
}

function StepAccount() {
  const { num, title, body } = STEP_ACCOUNT;
  return (
    <Step num={num} title={title}>
      <p>
        {body.before}
        <strong>{body.strong}</strong>
        {body.after}
      </p>
    </Step>
  );
}

function StepConnect() {
  const c = STEP_CONNECT;
  const logos: Record<"claude" | "openai" | "mcp", ReactNode> = {
    claude: <img className="gd-tab__logo" src={LOGO_SRC.claude} alt="" width={18} height={18} />,
    openai: <img className="gd-tab__logo" src={LOGO_SRC.openai} alt="" width={18} height={18} />,
    mcp: <McpGlyph />,
  };
  const panels: Record<GuideTab["id"], ReactNode> = {
    claude: (
      <>
        <ol className="gd-list">
          <li>
            {c.claude.steps.openSettings.before}
            <strong>{c.claude.steps.openSettings.strong}</strong>
            {c.claude.steps.openSettings.mid}
            <strong>{c.claude.steps.openSettings.strong2}</strong>
            {c.claude.steps.openSettings.after}
          </li>
          <li>
            {c.claude.steps.name.before}
            <code>{c.claude.steps.name.code}</code>
            {c.claude.steps.name.after}
            <CopyBlock id="claude-url" text={c.claude.url} />
          </li>
          <li>
            {c.claude.steps.add.before}
            <strong>{c.claude.steps.add.strong}</strong>
            {c.claude.steps.add.after}
          </li>
          <li>
            {c.claude.steps.check}
            <CopyBlock id="claude-check" text={c.claude.checkPrompt} />
          </li>
        </ol>
        <p>{c.claude.after}</p>
      </>
    ),
    "claude-code": (
      <>
        <p>{c.claudeCode.intro}</p>
        <CopyBlock id="claude-code-line" text={c.claudeCode.line} />
        <p>{c.claudeCode.manualIntro}</p>
        <CopyBlock id="claude-code-manual" text={c.claudeCode.manual} code />
        <p>
          {c.claudeCode.after.before}
          <code>{c.claudeCode.after.code}</code>
          {c.claudeCode.after.after}
        </p>
        <Skills of="claude-code" />
      </>
    ),
    chatgpt: (
      <>
        <ol className="gd-list">
          <li>
            {c.chatgpt.steps.open.before}
            <strong>{c.chatgpt.steps.open.strong}</strong>
            {c.chatgpt.steps.open.mid}
            <strong>{c.chatgpt.steps.open.strong2}</strong>
            {c.chatgpt.steps.open.after}
          </li>
          <li>
            {c.chatgpt.steps.name.before}
            <code>{c.chatgpt.steps.name.code}</code>
            {c.chatgpt.steps.name.after}
            <CopyBlock id="chatgpt-url" text={c.chatgpt.url} />
          </li>
          <li>
            {c.chatgpt.steps.create.before}
            <strong>{c.chatgpt.steps.create.strong}</strong>
            {c.chatgpt.steps.create.mid}
            <strong>{c.chatgpt.steps.create.strong2}</strong>
            {c.chatgpt.steps.create.after}
          </li>
          <li>
            {c.chatgpt.steps.check.before}
            <code>{c.chatgpt.steps.check.code}</code>
            {c.chatgpt.steps.check.after}
            <CopyBlock id="chatgpt-check" text={c.chatgpt.checkPrompt} />
          </li>
        </ol>
        <p>{c.chatgpt.after}</p>
        <p>{c.chatgpt.missing}</p>
      </>
    ),
    codex: (
      <>
        <p>{c.codex.intro}</p>
        <CopyBlock id="codex-line" text={c.codex.line} />
        <p>{c.codex.manualIntro}</p>
        <CopyBlock id="codex-manual" text={c.codex.manual} code />
        <Skills of="codex" />
      </>
    ),
    other: (
      <>
        <p>{c.other.intro}</p>
        <CopyBlock id="other-line" text={c.other.line} />
        <Skills of="other" />
      </>
    ),
  };
  const tabs: GuideTab[] = c.tabs.map((t) => ({ id: t.id, label: t.label, logo: logos[t.logo], panel: panels[t.id] }));
  return (
    <Step num={c.num} title={c.title}>
      <GuideClientTabs tabs={tabs} label={c.tabsLabel} />
      <p className="gd-signin">{c.signIn}</p>
    </Step>
  );
}

function Skills({ of }: { of: ClientTabId }) {
  return (
    <>
      <p>{SKILLS.intro}</p>
      <CopyBlock id="skills-line" within={of} text={SKILLS.line} />
    </>
  );
}

function StepAsk() {
  return (
    <Step num={STEP_ASK.num} title={STEP_ASK.title}>
      <p>{STEP_ASK.intro}</p>
      <Prompts />
      <More {...STEP_ASK.more} />
    </Step>
  );
}

/** the first requests to send. Shared with ConnectPage. */
export function Prompts() {
  return (
    <>
      {PROMPTS.map(({ id, text }) => (
        <CopyBlock key={id} id={id} text={text} />
      ))}
    </>
  );
}

function FaqSection({ offer }: { offer: boolean }) {
  return (
    <section className="vx-sec vx-faq-sec" aria-labelledby="gd-faq-title">
      <div className="vx-col">
        <BlockHead id="gd-faq-title" title={FAQ.h2} />
        <div className="vx-faq">
          {FAQ.items.map((f) => (
            <details key={f.q} className="vx-qa">
              <summary>
                <span className="vx-qa__q">{vxNoWidow(f.q, 16)}</span>
                <svg className="vx-qa__icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
                  <path d="M10 3.5v13M3.5 10h13" />
                </svg>
              </summary>
              <p className="vx-qa__a">{vxNoWidow(offer && "aOffer" in f ? f.aOffer : f.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * One prompt or command with its Copy button. `[bracketed]` parts are highlighted so the
 * reader sees what to replace; the button copies the exact text, brackets included.
 * `within`: the tab it is in, for a block that several tabs show.
 */
export function CopyBlock({ id, text, code = false, within }: { id: string; text: string; code?: boolean; within?: string }) {
  const textId = ["gd-block", within, id].filter(Boolean).join("-");
  return (
    <div className="gd-block" data-kind={code ? "code" : "prompt"}>
      <pre className="gd-block__text" id={textId}>
        <code>{withPlaceholders(text)}</code>
      </pre>
      <GuideCopyButton text={text} blockId={id} label="Copy" ariaLabel="Copy" selectTargetId={textId} />
    </div>
  );
}

function withPlaceholders(text: string): ReactNode {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    /^\[[^\]]+\]$/.test(part) ? (
      <mark key={i} className="gd-ph">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** Model Context Protocol mark, simplified to two strokes on the 24 grid. */
function McpGlyph() {
  return (
    <svg className="gd-tab__logo" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M4 11.5 11.6 3.9a2.8 2.8 0 0 1 4 4L9.9 13.6m6.6-5.6a2.8 2.8 0 0 1 4 4l-6.9 6.9a.9.9 0 0 0 0 1.3l1.5 1.5M13.8 5.8 7.2 12.4a2.8 2.8 0 0 0 4 4l6.6-6.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
