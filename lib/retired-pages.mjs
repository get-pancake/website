/**
 * The pages and posts that left the site on 2026-12-16, then on 2026-12-21 the example Plays, the
 * industry pages and the paid search pages, then on 2026-12-24 a test page, then on 2026-12-28 the comparisons
 * with 11x and Alta, and where each address goes now.
 *
 * Pancake is the revenue data warehouse for agents, and the site says only that. What was written
 * for the older stories (the AI cofounder, the AI employee, the company that runs itself, the AI SDR)
 * is gone, with the blog's "Pancake vs <tool>" posts about those products. Every address still
 * answers: one 301, straight to the closest page that is true today, never through another redirect
 * (six of them were redirects already, to posts that left too).
 *
 * Read by next.config.mjs. scripts/url-guard.mjs fails the build if a destination stops answering,
 * and scripts/known-urls.txt keeps the old addresses.
 */

const blog = (...slugs) => slugs.map((slug) => `/blog/${slug}`);
const industry = (...slugs) => slugs.map((slug) => `/for/${slug}`);

/** destination → the addresses it took over */
const GOES_TO = {
  // what the words meant: definitions, levels, stacks, checklists
  "/blog/what-is-agentic-operating-system": blog(
    "ai-cofounder-advisory-vs-operational",
    "autonomous-company-at-30k-mrr",
    "autonomous-company-benchmark-2026",
    "autonomous-company-readiness",
    "autonomous-company-stack",
    "five-levels-ai-cofounder-autonomy",
    "how-to-build-autonomous-company",
    "how-to-build-autonomous-company-ai-team",
    "traditional-vs-autonomous-company",
    "what-is-agentic-workforce",
    "what-is-ai-first-startup",
    "what-is-an-ai-cofounder",
    "what-is-an-ai-first-startup",
    "what-is-an-autonomous-company",
    "what-is-saap-software-as-a-partner",
    "zero-human-company",
  ),

  // tools compared: the roundups and "Pancake vs <tool>"
  "/compare": [
    "/11x-vs-pancake",
    "/alta-vs-pancake",
    "/claude-tag-vs-pancake",
    "/pancake-vs-paperclips",
    "/viktor-vs-pancake",
    ...blog(
      "best-ai-cofounder-tools-2026",
      "best-autonomous-company-platform-2026",
      "cofounder-co-alternatives",
      "how-to-choose-ai-cofounder-tool",
      "how-to-choose-right-ai-cofounder-level",
      "how-to-measure-ai-cofounder-roi",
      "onemancompany",
      "pancake-vs-cofounder",
      "pancake-vs-aicofounders",
      "pancake-vs-viktor",
      "pancake-vs-agentfounder",
      "pancake-vs-ai-cofounders",
      "pancake-vs-andon-labs",
      "pancake-vs-autonoma",
      "pancake-vs-cofounder-ai",
      "pancake-vs-cofounder-co",
      "pancake-vs-cofounder-im",
      "pancake-vs-cofounder-so",
      "pancake-vs-cofounderbot",
      "pancake-vs-copreneur-ai",
      "pancake-vs-crevio",
      "pancake-vs-doola",
      "pancake-vs-entonomy",
      "pancake-vs-fonda",
      "pancake-vs-foundertwin",
      "pancake-vs-kompany",
      "pancake-vs-kortix",
      "pancake-vs-light-anchor",
      "pancake-vs-locus-founder",
      "pancake-vs-mettacofounder",
      "pancake-vs-naive",
      "pancake-vs-nanocorp",
      "pancake-vs-onemancompany",
      "pancake-vs-pair",
      "pancake-vs-pango",
      "pancake-vs-paperclip",
      "pancake-vs-paperclips",
      "pancake-vs-polsia",
      "pancake-vs-shogo",
      "pancake-vs-sogood",
      "pancake-vs-solo-founder-os",
      "pancake-vs-startive-ai",
      "pancake-vs-startup-studio",
      "pancake-vs-thomas",
      "pancake-vs-tycoon",
      "pancake-vs-venturos",
      "pancake-vs-victora",
      "pancake-vs-vybe",
      "team-agent-platforms-compared",
      "viktor-alternatives",
      "viktor-vs-pancake",
      "viktor-vs-pancake-pricing",
    ),
  ],

  // founders who build alone
  "/blog/yc-w26-solo-founders": blog(
    "ai-agents-for-startup-operations",
    "how-to-run-engineering-without-a-dev-team",
    "how-to-run-finance-without-a-finance-team",
    "how-to-run-hr-without-an-hr-team",
    "how-to-run-legal-without-a-legal-team",
    "how-to-run-one-person-company-2026",
    "how-to-run-support-without-a-support-team",
    "how-to-scale-zero-headcount-business-model",
    "pancake-vs-comatch",
    "pancake-vs-human-cofounder",
    "replacing-first-five-hires-with-ai",
    "running-a-company-with-ai",
    "the-next-unicorns-will-have-five-employees",
  ),

  // selling before the first sales hire
  "/blog/founder-led-sales": blog(
    "autonomous-gtm-without-sales-team",
    "how-to-run-marketing-without-a-marketing-team",
    "pancake-vs-hiring-a-bdr",
  ),

  // AI SDR products
  "/blog/ai-lead-generation-tools": blog("aisdr-alternatives", "alta-alternatives", "artisan-alternatives"),
  // one of the answer pages a partner writes for us, under /learn (lib/learn-proxy.mjs): redirects
  // run before the proxy, so this one stops here (pointed at live /blog/buying-signals-b2b rather
  // than the scheduled /blog/signal-based-selling coming-soon page)
  "/blog/buying-signals-b2b": ["/learn/founders-are-replacing-generic-ai-sdr-blasts-with-signal-based-outreach-they"],

  // 2026-12-21: the example Plays, the 40 industry pages and their hub, and the paid search pages. A
  // use case tells the same job from the warehouse, for every market at once, with what your agent
  // sees and what it does next. The assistants' own pages say what an agent answers from it.
  "/use-cases": [
    "/plays",
    "/for",
    ...industry(
      "ai-automation-agencies", "ai-startups", "branding-agencies", "cloud-consultancies",
      "consultants", "corporate-training-companies", "cybersecurity-firms", "data-consultancies",
      "developer-tools", "event-agencies", "executive-coaches", "executive-search-firms",
      "fintech-startups", "fractional-cfos", "fractional-cmos", "gtm-agencies",
      "healthtech-startups", "hr-consultants", "hr-tech-startups", "industrial-tech-startups",
      "legal-tech-startups", "logistics-tech-startups", "marketing-agencies", "martech-startups",
      "msps", "ppc-agencies", "pr-firms", "recruiting-agencies", "retail-tech-startups",
      "revops-consultants", "saas-startups", "seo-agencies", "shopify-agencies",
      "software-development-agencies", "solar-companies", "solopreneurs",
      "sustainability-consultants", "ux-design-agencies", "video-production-companies",
      "web-design-agencies",
    ),
  ],
  "/use-cases/hot-accounts": ["/plays/recently-funded-startups", "/plays/companies-hiring", "/plays/tech-stack"],
  "/use-cases/warm-contacts": ["/lead-generation-software"],
  "/claude": ["/claude-for-sales", "/ai-sales-agents"],
  "/chatgpt": ["/chatgpt-for-sales"],

  // 2026-12-24: the second landing page, a test of September that no page linked
  "/": ["/agents"],

  // OpenClaw
  "/blog/openclaw-for-founders-managed-vs-diy": ["/openclaw-vs-pancake"],
  "/blog/what-is-openclaw-pancake-ai-runtime": blog("pancake-vs-hermes-openclaw"),
};

export const RETIRED_PAGES = Object.entries(GOES_TO).flatMap(([destination, sources]) =>
  sources.map((source) => ({ source, destination, statusCode: 301 })),
);

/**
 * The words of those stories. No page or post uses them any more, about Pancake or about another
 * product, so one that comes back fails the build: scripts/blog-lint.mjs reads every post whole, and
 * scripts/homepage-lint.mjs the pages' copy, the comparisons and the files written for AI assistants.
 * A human co-founder passes, and so does "OpenAI co-founder".
 */
export const RETIRED_STORY =
  /\bAI[ -]?(?:co-?founders?|[SB]DRs?)\b|\bAI[ -](?:employees?|team-?mates?|co-?workers?|workers?|workforces?)\b|\bautonomous[ -](?:compan(?:y|ies)|business(?:es)?)\b|\bzero-(?:human|headcount)\b/i;
