import type { SourceId } from "@/components/sections/warehouse/Source";

/**
 * Why one warehouse, and not one connector per tool, in one picture: two people ask the same question.
 * Shared by /compare, /claude, /chatgpt and /codex (OneWarehouse.tsx), so the four pages say the same
 * thing, each with the name of its own assistant.
 *
 * No speed figure: the pages may print one once it has been measured.
 */
export type Run = { who: string; face: "blue" | "pink"; reads: readonly SourceId[]; answer: string };
export type Way = { title: (ai: string) => string; runs: readonly Run[]; result: string };

export const SAME_QUESTION: { asks: string; question: string; apart: Way; together: Way & { reads: string }; note: string } = {
  asks: "Two people ask",
  question: "Which lost deals should we reopen?",
  apart: {
    title: (ai) => `${ai} with one connector per tool`,
    runs: [
      { who: "RevOps", face: "blue", reads: ["hubspot", "gong", "rb2b"], answer: "14 deals" },
      { who: "Sales", face: "pink", reads: ["hubspot", "slack"], answer: "9 deals" },
    ],
    result: "Two answers",
  },
  together: {
    title: (ai) => `${ai} with Pancake`,
    /** the sources are in the warehouse, not in the route */
    reads: "One warehouse",
    runs: [
      { who: "RevOps", face: "blue", reads: [], answer: "11 deals" },
      { who: "Sales", face: "pink", reads: [], answer: "11 deals" },
    ],
    result: "One answer",
  },
  note: "The numbers are examples.",
};
