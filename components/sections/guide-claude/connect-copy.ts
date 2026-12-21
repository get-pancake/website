import {
  GUIDE_PATH,
  HERO,
  LEDE,
  MCP_URL,
  SETUP_LINE,
  STEP_CONNECT,
} from "@/components/sections/guide-claude/guide-copy";
import { OG_IMAGE_ALT } from "@/lib/social-meta";

/**
 * The "Connect" pages: /chatgpt and /codex, one per AI client the site names besides Claude
 * (founder 2026-10-17: a Features column in the footer "like Gojiberry's", whose connect pages
 * are one per assistant). /claude stays the guide for Claude and Claude Code.
 *
 * Founder, same day, on these pages: "les pages doivent être simples et expliquer les guidelines
 * clairement et efficacement". So a connect page is a how-to: one line on what you get, four
 * numbered steps, three prompts to start with (guide-prompts.ts), the other clients. 2026-12-21: before
 * the steps, why one warehouse and not a connector per tool (OneWarehouse, shared with /compare and
 * /claude); what was in a "Good to know" list is in the step it is about.
 *
 * The steps are the product's own (checked 2026-10-17):
 *   - ChatGPT: the guide's ChatGPT tab (STEP_CONNECT.chatgpt: OpenAI's custom MCP server flow,
 *     founder-confirmed 2026-10-13). The app shows no ChatGPT route of its own, and the OpenAI
 *     directory listing was still a draft (pancake-cmo docs/integrations/
 *     pancake-marketplace-submissions.md).
 *   - Codex: the app's terminal route (Settings › Claude & Codex, "Prefer the terminal?":
 *     RECOMMENDED_MCP_CLIENTS in apps/frontend/src/features/settings/mcp-install-data.ts), plus the
 *     sign-in from get-pancake/agent-plugins codex/README.md (`codex mcp login pancake`, Codex CLI
 *     0.148 or newer). The plugin carries the skills, so there is no skills step. The app's
 *     paste-one-line route (install.md) is the "no terminal" line of the same step.
 */

export type ConnectClientId = "chatgpt" | "codex";

export const CONNECT_PATHS: Record<ConnectClientId, string> = {
  chatgpt: "/chatgpt",
  codex: "/codex",
};

/** Inline copy: plain text, a <strong> (a button or menu name) or a <code> (what you type). */
export type Inline = string | { b: string } | { code: string };

/** What is copied: a URL, a command or a prompt. */
export type ConnectBlock = { id: string; text: string; code?: boolean };

export type ConnectStep = {
  title: string;
  /** Lines and what to copy, in the order they are read. */
  parts: (Inline[] | ConnectBlock)[];
  /** Step 01 carries the Book a demo pill (Start free until 2026-12-01). */
  demoButton?: boolean;
};

export type ConnectClient = {
  id: ConnectClientId;
  path: string;
  name: string;
  meta: { title: string; description: string; ogTitle: string; crumbPage: string };
  h1: string;
  lede: string;
  steps: ConnectStep[];
};

/* ─── shared ────────────────────────────────────────────────────────────────── */

const ACCOUNT_STEP: ConnectStep = {
  title: "Get an account",
  // 2026-12-01 (founders): accounts open after a demo; was "Click Start free and add your website."
  parts: [["Click ", { b: "Book a demo" }, ". We open your account with you, connect your CRM, and Pancake builds your Brain in a few minutes."]],
  demoButton: true,
};

const checkStep = (name: string, line: Inline[]): ConnectStep => ({
  title: "Check it works",
  parts: [
    line,
    { id: `${name.toLowerCase()}-check`, text: STEP_CONNECT.chatgpt.checkPrompt },
    [`If ${name} answers with your company, you're connected.`],
  ],
});

const REMOVE: Inline[] = ["Remove access anytime in Pancake, under ", { b: "Settings → Claude & Codex" }, "."];

export const CONNECT_SHARED = {
  /** Hero line under the lede: the guide's. */
  setup: HERO.setup,
  demoButton: HERO.primary,
  stepsButton: "See the steps",
  steps: { h2: "Four steps" },
  prompts: { h2: "Then ask" },
  /** The closing line: every other way in. */
  others: { lead: "Using another AI?", other: { label: "Other agents", href: `${GUIDE_PATH}#setup` } },
  crumbHome: "Pancake",
  ogImageAlt: OG_IMAGE_ALT,
} as const;

/* ─── the two pages ─────────────────────────────────────────────────────────── */

export const CONNECT_CLIENTS: Record<ConnectClientId, ConnectClient> = {
  chatgpt: {
    id: "chatgpt",
    path: CONNECT_PATHS.chatgpt,
    name: "ChatGPT",
    meta: {
      title: "Connect Pancake to ChatGPT (MCP): four steps, no API key",
      description:
        "Add Pancake to ChatGPT as a custom MCP server and sign in in your browser. ChatGPT then reads one history per account, from your CRM, product and billing.",
      ogTitle: "Connect Pancake to ChatGPT",
      crumbPage: "Connect Pancake to ChatGPT",
    },
    h1: "Connect Pancake to ChatGPT",
    lede: LEDE("ChatGPT"),
    steps: [
      ACCOUNT_STEP,
      {
        title: "Add Pancake",
        parts: [
          [
            "On chatgpt.com, open ",
            { b: "Plugins" },
            ", click + and pick ",
            { b: "Add custom MCP server" },
            ". Name it ",
            { code: "Pancake" },
            " and paste this URL:",
          ],
          { id: "chatgpt-url", text: MCP_URL },
          [STEP_CONNECT.chatgpt.missing],
        ],
      },
      {
        title: "Sign in",
        parts: [
          [
            "Choose ",
            { b: "OAuth" },
            ", accept the warning and click ",
            { b: "Create as a plugin" },
            ". Sign in to Pancake, pick your workspace and approve.",
          ],
          REMOVE,
        ],
      },
      checkStep("ChatGPT", ["Install the plugin. In a new chat, type ", { code: "@Pancake" }, " and ask:"]),
    ],
  },
  codex: {
    id: "codex",
    path: CONNECT_PATHS.codex,
    name: "Codex",
    meta: {
      title: "Connect Pancake to Codex (MCP): four steps, no API key",
      description:
        "Install the Pancake plugin for Codex and sign in in your browser. Codex then reads one history per account, from your CRM, product and billing.",
      ogTitle: "Connect Pancake to Codex",
      crumbPage: "Connect Pancake to Codex",
    },
    h1: "Connect Pancake to Codex",
    lede: LEDE("Codex"),
    steps: [
      ACCOUNT_STEP,
      {
        title: "Install the plugin",
        parts: [
          ["In your terminal, with Codex CLI 0.148 or newer, run:"],
          {
            id: "codex-plugin",
            text: "codex plugin marketplace add get-pancake/agent-plugins\ncodex plugin add pancake@pancake",
            code: true,
          },
          ["No terminal? Paste this line into Codex instead:"],
          { id: "codex-line", text: SETUP_LINE },
        ],
      },
      {
        title: "Sign in",
        parts: [
          ["Run:"],
          { id: "codex-login", text: "codex mcp login pancake", code: true },
          ["Your browser opens. Sign in to Pancake, pick your workspace and approve."],
          REMOVE,
        ],
      },
      checkStep("Codex", ["Start Codex and ask:"]),
    ],
  },
};

/** The other clients' links, Claude first: "Using another AI? Claude · Codex · Other agents". */
export function connectOthers(id: ConnectClientId): { label: string; href: string }[] {
  const rest = (Object.keys(CONNECT_PATHS) as ConnectClientId[])
    .filter((k) => k !== id)
    .map((k) => ({ label: CONNECT_CLIENTS[k].name, href: CONNECT_PATHS[k] }));
  return [{ label: "Claude", href: GUIDE_PATH }, ...rest, CONNECT_SHARED.others.other];
}
