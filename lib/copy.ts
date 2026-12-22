/** Locked marketing copy — do not change without explicit approval */

/**
 * The site description: the homepage hero lede, which is also the Google
 * description line (homepage + root-layout metadata, og/twitter, and the
 * Organization + SoftwareApplication JSON-LD all read it from here).
 * 2026-09-30: AI SEO retired from the product (pancake-cmo PR #1037), so the
 * third clause "grow your AI search visibility" became "reach out in your
 * voice". Founder-sensitive: change only with the founder's sign-off.
 * 2026-10-12: the founder's own new lede, with the H1 "Deploy GTM ideas in
 * seconds" (now in LpHero.tsx). His second pass that day: the first was
 * H1 "Agentic infrastructure to run your go-to-market" over a longer lede.
 * 2026-10-27: the lede stays under the founder's new H1, "Infrastructure to
 * run your GTM factory"; "Infrastructure powering your GTM factory" on
 * 2026-10-28, then "Infrastructure to power your GTM factory" the same evening,
 * and "Infrastructure powering" again since 2026-10-30 (neither echoes this
 * line's "to run your").
 * 2026-11-09, the vision homepage tried "Pancake is the revenue data warehouse.
 * It does the engineering, so your agent can sell." On 2026-11-12 the founder
 * kept "Pancake gives your agent the brain, the data and the tools to run your
 * go-to-market.", then, the same night, ended it on revenue: "Changer le H2
 * aussi … -> … to power your revenue engine."
 * 2026-11-12, later, the founder's new H2 after a copy pass with devin.ai as the model (three
 * verbs, the 1-2-3 in one sentence, the agent runs the Play): "Pancake connects your revenue
 * data, adds live market signals, and lets your agent run the next best Play." It is also the
 * site's description (search results, shared links) and the app's (pancake-cmo
 * apps/frontend/index.html mirrors it).
 * 2026-12-14, the warehouse homepage (founder: "crystal clear on who we are and what's our added
 * value for startups"), H1 "The revenue data warehouse for agents". The same day, on
 * the line under it: "j'aime pas le no data team is needed", "On peut faire mieux sur le h2",
 * "il faut être hyper explicite". Then, on "ranks who to sell to next": "l'intelligence est
 * côté agents plutôt non - comment formuler dans ce cas les choses d'infra tout en étant value
 * oriented ?", which gave "Pancake connects your CRM, product, billing and market data into one
 * history per account, so your agents know who to sell to and why." Later that day: "h2 on peut
 * faire mieux genre 'plug and play' et mieux axer le truc autour de l'icp et de la valeur qu'on a
 * quoi / to make your agent your best GTM engineer", which gave "Plug in your CRM, product,
 * billing and market data to make your agent your best GTM engineer." Then he wrote the line
 * himself: "Pancake unifies and maintains your CRM, product, billing and market data, turning
 * your AI agent into your best GTM engineer." What Pancake does with a team's data, and what its
 * agent becomes: the GTM engineer that the teams Pancake is for (B2B teams with a GTM engineer)
 * rely on. The hero sets it on two lines on desktop, broken after the comma
 * (SITE_DESCRIPTION_LINES); tablets and phones wrap it. Search results and shared links read
 * the one sentence.
 * 2026-12-15, with the homepage refactor: the line says where the data goes, "in one live GTM
 * warehouse".
 * 2026-12-17, the founder's new hero, both lines in his words: H1 "The simplest way to turn your
 * data into revenue" (LpHero.tsx), and this line, what Pancake is and what it gets a team's AI
 * agents to do. Two lines on desktop and tablets, broken after "AI agents"; phones wrap it.
 * 2026-12-18, the founder's pick: the line says that the market's data comes with the warehouse, as
 * "50+ data providers built in" (his figure, the same on every page). Two lines on desktop, broken
 * after "built in"; tablets and phones wrap it. The app's link preview mirrors it by hand
 * (pancake-cmo, apps/frontend/index.html).
 */
export const SITE_DESCRIPTION_LINES = [
  "A plug-and-play data warehouse with 50+ data providers built in,",
  "so your AI agents find new deals, spot upsell opportunities and prevent churn.",
] as const;
export const SITE_DESCRIPTION = SITE_DESCRIPTION_LINES.join(" ");
