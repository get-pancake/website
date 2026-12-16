/**
 * The credit plan stopped being the public offer on 2026-12-15: Pancake's price is a monthly quote
 * (lib/offer.ts). Its levels, credit allowances, free trial and units never come back on a page
 * that sells Pancake.
 *
 * Read by lib/verticals/validate.ts and scripts/verticals-audit.mjs (the /for pages),
 * scripts/homepage-lint.mjs (the homepage, /pricing, the acquisition pages, Pancake's side of the
 * comparisons, the agent-facing files) and scripts/blog-lint.mjs (what an article says about
 * Pancake). Another product's price is never theirs to judge. A lookup's cost ("50 credits") is
 * how the app works, not an offer, and passes.
 *
 * The pages that keep their own figures are not read: /pricing's billing block, /white-glove, and
 * /guides/claude, whose campaign code is for the self-serve plan.
 */
export const OLD_OFFER =
  /\$ ?(?:99|189|359|679|1,299)\b(?!,)|\b(?:30|60|120|240|480|960),000 (?:free )?credits\b|\bfree trials?\b|\b(?:7|seven)[- ]day trial\b|\bunlimited (?:credits|plays|seats|teammates)\b|\bper workspace\b|\bstart(?:s|ed)? (?:for )?free\b/i;
