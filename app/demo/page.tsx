import type { Metadata } from "next";
import DemoRequestFlow from "@/components/sections/demo/DemoRequestFlow";
import { DEMO_CALL } from "@/lib/booking";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/demo.css";
import "@/app/_styles/ai-sales-call.css";
import "@/app/_styles/demo-request.css";

const title = "Book a demo · Pancake";
const description = `See how Pancake keeps CRM, product and billing data up to date for teams and AI agents. Request a ${DEMO_CALL.minutes}-minute demo with François, our co-founder.`;

export const metadata: Metadata = {
  title,
  description,
  ...social({ path: "/demo", title, description }),
  alternates: { canonical: "https://pancake.ai/demo" },
};
export default function DemoPage() {
  return <DemoRequestFlow />;
}
