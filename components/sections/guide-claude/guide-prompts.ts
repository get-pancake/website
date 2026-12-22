import { USE_CASES_PATH, pageOf } from "@/components/sections/warehouse/use-cases/data";

/**
 * The first requests to send, on /claude (step 03), /chatgpt and /codex. Three of them: every use case
 * page has its own, and public/guides/claude.md, which an assistant reads, has the longer list.
 * What is in brackets is the reader's to replace.
 */
const churn = pageOf("churn-alerts");
if (!churn) throw new Error('guide prompts: no use case page "churn-alerts"');

export const PROMPTS: readonly { id: string; text: string }[] = [
  { id: "prompt-account", text: "Tell me everything that happened with [company]: deals, calls, usage, invoices and news. Say where each fact comes from." },
  { id: "prompt-reopen", text: "Which lost deals should we reopen, and what changed since we lost them?" },
  /** the use case page's own request */
  { id: "prompt-churn", text: churn.prompt },
];

export const STEP_ASK = {
  num: "03",
  title: "Ask",
  intro: "Copy one, replace what's in brackets, send. Nothing changes until you approve it.",
  more: { href: USE_CASES_PATH, label: "All use cases" },
} as const;
