import "server-only";

/**
 * Who gets the email about a demo request when its card cannot reach Slack and
 * no Slack webhook takes it (lib/demo-alert.ts): DEMO_REVIEWER_EMAILS, or
 * François's two addresses. The review itself happens in Slack.
 */
export function demoReviewerEmails(): string[] {
  return (process.env.DEMO_REVIEWER_EMAILS || "francois@pancake.ai,francois@getpancake.ai")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
