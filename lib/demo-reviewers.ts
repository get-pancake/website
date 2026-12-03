import "server-only";

/**
 * Who can approve a request at /demo/review, and who hears about a new one
 * when no Slack webhook is set (lib/demo-alert.ts): DEMO_REVIEWER_EMAILS, or
 * François's two addresses.
 */
export function demoReviewerEmails(): string[] {
  return (process.env.DEMO_REVIEWER_EMAILS || "francois@pancake.ai,francois@getpancake.ai")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
