import type { Metadata } from "next";
import DemoRequestFlow from "@/components/sections/demo/DemoRequestFlow";
import { DEMO_CALL } from "@/lib/booking";
import "@/app/_styles/landing-v3.css";
import "@/app/_styles/demo.css";
import "@/app/_styles/ai-sales-call.css";
import "@/app/_styles/demo-request.css";
export const metadata: Metadata = {
  title: "Book a demo · Pancake",
  description: `Book a ${DEMO_CALL.minutes}-minute demo with François, our co-founder. Tell us your goal, your role and your company size.`,
  alternates: { canonical: "https://pancake.ai/demo" },
};
export default function DemoPage() {
  return <DemoRequestFlow />;
}
