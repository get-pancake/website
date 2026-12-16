/** Locked marketing copy — do not change without explicit approval */

/**
 * The site description: the homepage hero lede, which is also the Google
 * description line (homepage + root-layout metadata, og/twitter, and the
 * Organization + SoftwareApplication JSON-LD all read it from here).
 * 2026-09-30: AI SEO retired from the product (pancake-cmo PR #1037), so the
 * third clause "grow your AI search visibility" became "reach out in your
 * voice". Founder-sensitive: change only with the founder's sign-off.
 * 2026-10-12: the founder's own new lede, with the H1 "Deploy GTM ideas in
 * seconds" (LpAudienceHeadline.tsx). His second pass that day: the first was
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
 */
export const SITE_DESCRIPTION_LINES = [
  "Pancake unifies your CRM, product, billing and market data in one live GTM warehouse,",
  "turning your AI agent into your best GTM engineer.",
] as const;
export const SITE_DESCRIPTION = SITE_DESCRIPTION_LINES.join(" ");

export const hero = {
  /** H1 line 1 (break before autonomous) */
  h1Before: "Let OpenClaw run your",
  /** H1 line 2: autonomous + ref marker SVG + h1After */
  h1After: " company.",
  h2: "Instantly deploy an army of open source agents to run your company.",
  h3: "Human board. AI execution.",
  /** Hero + navbar primary CTA */
  cta: "Start building",
  /** Hero autonomous + ref markers + CTA fill (sync themes/neo-brutalism --accent) */
  autonomousAccent: "#FF8FA3",
  humanBoardAnchorId: "human-board-execution",
} as const;

export const orgChart = {
  title: "An entire organization working for you while you sleep.",
  youLabel: "You",
  ceoLabel: "AI Co-Founder",
  /** Shown once under each cluster’s agent grid */
  moreComingSoon: "+ build your own",
  /** Visual clusters only — flat reporting to your AI cofounder */
  clusters: [
    {
      id: "growth",
      label: "GROWTH",
      tint: "#FFE4EC",
      agents: [
        "Outbound SDR",
        "Email Marketer",
        "Ad Manager",
        "Copywriter",
        "Social Media Manager",
        "Partnership Outreach",
      ],
    },
    {
      id: "engineering",
      label: "ENGINEERING",
      tint: "#E4EEFF",
      agents: [
        "Full-stack Engineer",
        "DevOps",
        "QA Tester",
        "Performance Monitor",
        "Security Auditor",
      ],
    },
    {
      id: "operations",
      label: "OPERATIONS",
      tint: "#FFF8E1",
      agents: [
        "Scheduling",
        "Customer Support",
        "Recruiting Screener",
        "Contract Reviewer",
        "Invoicing",
        "Onboarding Specialist",
      ],
    },
  ],
  features: [
    {
      title: "Markdown-configured",
      description:
        "Every agent, role, and workflow defined in .md files you control",
    },
    {
      title: "Plugged into your brain",
      description:
        "Agents pull context from your Notion, docs, and meeting notes. They know your business.",
    },
    {
      title: "Always on",
      description: "Your agent org runs 24/7. No downtime, no sick days",
    },
  ],
} as const;

export const slack = {
  titleLine1: "Your agents live in Slack.",
  titleLine2: "They don't wait to be asked.",
  workspaceName: "Your Company",
  channels: ["#briefing", "#outbound", "#content", "#product"] as const,
  defaultChannel: "#briefing" as const,
  /** Unread counts shown on channel rows (Slack-style badges) */
  channelUnread: {
    "#briefing": 1,
    "#outbound": 3,
    "#content": 1,
    "#product": 2,
  } as const,
  /** Agents that post in channels — sidebar DMs removed; used for avatars in the thread */
  agents: [
    { handle: "aria", initials: "AR", avatarColor: "#E9738E" },
    { handle: "scout", initials: "SC", avatarColor: "#1264A3" },
    { handle: "ghostwriter", initials: "GW", avatarColor: "#5B2C83" },
    { handle: "shipwright", initials: "SW", avatarColor: "#2EB67D" },
  ] as const,
} as const;

export const itLearns = {
  headlineBefore: "Give feedback. It gets ",
  headlineAccent: "sharper",
  subhead: "Correct it once. It remembers forever.",
} as const;

export const safeCompliant = {
  title: "You're always in control.",
  badges: [
    {
      icon: "check" as const,
      title: "Human guardrails",
      description: "Sensitive actions pause and wait for your go-ahead.",
    },
    {
      icon: "list" as const,
      title: "Full audit trail",
      description: "Every action every agent takes is recorded.",
    },
    {
      icon: "lock" as const,
      title: "Scoped access",
      description: "Each agent only sees what it needs.",
    },
  ],
} as const;

export const stackIntegrations = {
  title: "Plug in your stack. Agents do the rest.",
  subtitle:
    "Connect your tools. Your agents read, write, ship, and sell through them, like an employee would.",
  integrations: [
    {
      id: "github",
      name: "GitHub",
      description: "Opens PRs, writes tests, ships hotfixes at 3 AM.",
    },
    {
      id: "vercel",
      name: "Vercel",
      description: "Deploys previews, promotes to prod, rolls back.",
    },
    {
      id: "granola",
      name: "Granola",
      description: "Meeting notes and call context feed agent memory.",
    },
    {
      id: "gmail",
      name: "Gmail",
      description: "Reads inbox, drafts replies, labels and routes mail.",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      description: "Sources leads, sends personalized outreach.",
    },
    {
      id: "x",
      name: "X",
      description: "Posts threads, engages replies, grows audience.",
    },
    {
      id: "notion",
      name: "Notion",
      description: "Writes postmortems, specs, changelogs, CRM updates.",
    },
    {
      id: "slack",
      name: "Slack",
      description: "Reports progress, asks approvals, briefs you daily.",
    },
  ],
  mcpRow: "+ Any tool with an API",
} as const;

export const finalCta = {
  title: "Build your autonomous company.",
  subtitle: "Deploy in minutes. Scale without hiring.",
  cta: "Start building",
} as const;

export const talkToHuman = {
  title: "Or talk to a human",
  subtitle: "Let's put your company on autopilot",
} as const;
