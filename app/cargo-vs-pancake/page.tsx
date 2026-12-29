import type { Metadata } from "next";

import { VersusPage, versusMetadata, versusViewport, type VersusConfig } from "@/components/sections/compare/VersusPage";
import { PANCAKE, WARM, difference } from "@/components/sections/compare/versus-copy";
import { OFFER_LINES } from "@/lib/offer";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";

// Cargo facts read on its own pages on 2026-12-29:
// - getcargo.ai: title "Go-to-Market Infrastructure for Coding Agents", heading "GTM infrastructure for coding
//   agents", "Give your coding agent the primitives to build your go-to-market. Cargo runs it."; "Your agent
//   writes it. Cargo runs it."; the repo holds "Your GTM logic as code, reviewed in pull requests"; "Your data:
//   Your warehouse or ours"; "Your context: ICP, playbooks, policies"; "One platform and one bill, data
//   providers included"; data models merge "CRM, warehouse, product usage and enrichment"; context is "your
//   ICP, personas, objections and rules" as files in the repo; coding agents: Claude Code, Cursor, Codex,
//   Gemini CLI and Devin; FAQ: "Cargo also has an MCP server".
// - getcargo.ai/mcp: Claude, ChatGPT and any MCP client connect to the workspace.
// - getcargo.ai/pricing: Free, 100 credits at sign-up, valid 30 days, no card; Pay as you go $0.08 a credit;
//   Growth $1,000 a month for 15,000 credits a month, billed monthly (yearly: 2 months free); Enterprise
//   custom, annual contract; "Every tier includes the whole product: agents, workflows, data models and 150+
//   integrations"; add-ons on top of any plan: Advisory +$2,000 a month, Co-build +$4,000 a month, Managed
//   from $10,000 a month.
const description =
  "Cargo vs. Pancake: Cargo is GTM infrastructure for coding agents, which write workflows as code that Cargo runs. Pancake is the revenue data warehouse for AI agents.";

const config: VersusConfig = {
  slug: "cargo-vs-pancake",
  competitor: "Cargo",
  title: "Cargo vs. Pancake | GTM workflows as code or a GTM warehouse",
  description,
  h1: ["Cargo runs the GTM code your agent writes.", "Pancake keeps the data your agents read."],
  lede: description,
  question: {
    h2: "Same agent, two starting points",
    line: "Cargo runs the workflows your coding agent writes. Pancake maintains the warehouse and the memory your agents read.",
    asks: "Your team asks",
    question: "Who should we talk to this week?",
    parts: WARM,
    theirs: {
      line: "Runs the workflow your agent wrote",
      result: "A workflow that runs",
    },
    ours: { line: "Reads one history per account", result: "12 people who know you" },
  },
  reasons: [
    {
      title: "Start with the warehouse built",
      line: "On Cargo, your coding agent writes the GTM logic as code, and you review it. With Pancake, the warehouse, the matching and the market data are already there.",
      picture: "kitchen",
    },
    {
      title: "Keep one memory of every account",
      line: "Pancake matches every record to one company and one person, keeps one history per account, and holds who fits and who to skip in its GTM Brain.",
      picture: "story",
    },
    {
      title: "Ask from the agent you use",
      line: "Claude, Claude Code, ChatGPT and Codex connect to Pancake with a browser sign-in. They read your accounts and say which one deserves attention, and why.",
      picture: "agents",
    },
  ],
  rows: [
    { feature: "What it’s for", theirs: "Running GTM workflows written as code", pancake: PANCAKE.talk },
    { feature: "Who builds it", theirs: "Your coding agent, reviewed by you", pancake: { text: "Pancake maintains it" } },
    { feature: "Where the logic lives", theirs: "TypeScript in a repo you own", pancake: { text: "Plays you describe in plain words" } },
    { feature: "Your data", theirs: "Your warehouse or Cargo’s", pancake: PANCAKE.home },
    { feature: "Team context", theirs: "ICP and playbooks as files in your repo", pancake: { text: "GTM Brain: who fits, who to skip" } },
    { feature: "Market data", theirs: "Data providers, on the same bill", pancake: PANCAKE.data },
    { feature: "Price", theirs: "From $0.08 a credit", pancake: PANCAKE.price },
  ],
  faq: [
    difference(
      "Cargo",
      "Cargo calls itself GTM infrastructure for coding agents: your coding agent, such as Claude Code, Cursor or Codex, writes your GTM workflows as code in a repository you own, and Cargo runs them in production, on your warehouse or its own.",
    ),
    {
      q: "What is Cargo used for?",
      a: "Cargo runs the GTM workflows that enrich, score, route and email leads and accounts. Your coding agent writes them in TypeScript, a pull request shows the change, and merging deploys it. Cargo then runs each workflow on a trigger or a schedule, retries failed steps and logs every run.",
    },
    {
      q: "Is Cargo a good fit for my team?",
      a: "Cargo fits teams with GTM engineers or coding agents that want to write and run GTM workflows as code, and review each change in a pull request. Pancake fits teams whose agents need a maintained revenue data warehouse: one history per account, market data from 50+ data providers and a GTM Brain, without building the data layer themselves.",
    },
    {
      q: "Can we use Cargo and Pancake together?",
      a: "Both can work from a warehouse you already have: Cargo runs on your warehouse or its own, and Pancake reads BigQuery, Snowflake, Postgres and Supabase, and can run inside your own BigQuery, Snowflake or Supabase.",
    },
    {
      q: "What are Cargo alternatives?",
      a: "It depends on the job. For GTM workflows and enrichment built in tables, teams look at Clay. For a maintained GTM data warehouse that AI agents read through one MCP server, with market data built in, Pancake is the alternative. See Clay and Pancake, linked under More comparisons.",
    },
    {
      q: "How do the prices compare?",
      a: `As of December 29, 2026, on getcargo.ai/pricing, Cargo gives 100 free credits at sign-up, valid for 30 days. Pay as you go is $0.08 a credit, and Growth is $1,000 a month for 15,000 credits, billed monthly. Enterprise is custom, on an annual contract. Hands-on help costs extra on top of a plan: Advisory is $2,000 a month, Co-build $4,000 a month, and Managed starts at $10,000 a month. ${OFFER_LINES.sentence}`,
    },
  ],
  sources: [
    { href: "https://www.getcargo.ai/", label: "Cargo homepage" },
    { href: "https://www.getcargo.ai/pricing", label: "Cargo pricing" },
    { href: "https://www.getcargo.ai/mcp", label: "Cargo MCP" },
    { href: `${SITE_ORIGIN}/pricing`, label: "Pancake pricing" },
  ],
  reviewed: "December 29, 2026",
  modified: "2026-12-29",
  related: [
    { href: "/blog/claude-code-for-gtm", label: "Claude Code for GTM" },
    { href: "/blog/mcp-for-sales", label: "MCP for sales" },
    { href: "/blog/what-is-organizational-memory-ai", label: "Organizational memory AI" },
    { href: "/blog/ai-agents-for-sales", label: "AI agents for sales" },
  ],
};

export const viewport = versusViewport;
export const metadata: Metadata = versusMetadata(config);

export default function CargoVsPancakePage() {
  return <VersusPage config={config} />;
}
