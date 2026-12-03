import { getAdminSession } from "@/lib/auth/admin";
import { demoReviewerEmails } from "@/lib/demo-reviewers";

export function getDemoReviewer() {
  const session = getAdminSession();
  return session && demoReviewerEmails().includes(session.email.toLowerCase()) ? session : null;
}
