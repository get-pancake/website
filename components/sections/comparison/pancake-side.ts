import type { CompareQuestion, PancakeCell } from "@/components/sections/compare/CompareBlocks";
import { OFFER_LINES, PRICING_PATH } from "@/lib/offer";

/**
 * What the page of each tool says of Pancake, in the same words on every page: its column of the table, its
 * card and the answers they share. The other tool's side stays on its own page, with its sources.
 */
export const PANCAKE = {
  job: { text: "The data warehouse your AI agents work from" },
  start: { text: "Connect your tools, and Pancake matches the records" },
  upkeep: { text: "Pancake runs the warehouse, you set the rules" },
  data: { text: "50+ data providers, next to your CRM, product and billing data" },
  history: { text: "One history per account, from every tool you connect" },
  rules: { text: "Your rules, applied to every account" },
  crm: { text: "HubSpot, Salesforce, Attio, Pipedrive and others" },
  agents: { text: "Claude, Claude Code, ChatGPT and Codex" },
  seats: { text: "Unlimited, on every plan" },
  price: { text: OFFER_LINES.tableCell, link: { href: PRICING_PATH, label: "See pricing" } },
  bestFor: { text: "Revenue teams that want one history per account, without running a warehouse" },
} satisfies Record<string, PancakeCell>;

/** Three cards: the tool, what is left to do, then what an agent does with Pancake. */
export const fitsOf = (tool: string, does: string, needs: string, pancake: string) => [
  { title: `What ${tool} does`, body: does },
  { title: "What your team needs", body: needs },
  { title: "What Pancake does", body: pancake },
];

/** The sentence every answer about AI agents ends on. */
export const CONNECTS = "Pancake connects to Claude, Claude Code, ChatGPT and Codex with a browser sign-in and no API key.";

export const asked = {
  difference: (tool: string, answer: string): CompareQuestion => ({ q: `What is the difference between ${tool} and Pancake?`, a: answer }),
  warehouse: {
    q: "Do we have to build our own warehouse?",
    a: "No. Pancake builds and maintains the company and contact tables. Your team defines which accounts matter, which to skip and who should follow up.",
  },
  pricing: (theirs: string): CompareQuestion => ({ q: "How does pricing compare?", a: `${theirs} ${OFFER_LINES.sentence}` }),
  /** for a tool that sends: `job` is what it keeps doing */
  together: (tool: string, job: string): CompareQuestion => ({
    q: `Can I use ${tool} and Pancake together?`,
    a: `Yes. Keep ${tool} for ${job}. Pancake holds the account history, so you know who to write to and who to leave out.`,
  }),
  claude: {
    q: "Can I use Pancake from Claude?",
    a: `Yes. ${CONNECTS} Your agent reads the account history and your rules through one connector.`,
  },
};
