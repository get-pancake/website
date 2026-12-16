import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LpAudience } from "@/components/sections/landing-v3/LpAudience";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpHero } from "@/components/sections/landing-v3/LpHero";
import { LpMarquee } from "@/components/sections/landing-v3/LpMarquee";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import "@/app/_styles/landing-v3.css";
import "./scheme.css";
import "./use-cases.css";

import { Base } from "./Base";
import { CaseScene } from "./Case";
import { UseCases } from "./UseCases";

/** Homepage scheme: the hero, the warehouse, the use cases. For review, never in production (as
 *  app/lp-dev/stages). */
export const metadata: Metadata = { title: "Homepage scheme", robots: { index: false, follow: false } };

const DEV_OR_PREVIEW = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export default function HomeScheme({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  if (!DEV_OR_PREVIEW) notFound();
  const time = searchParams.t ? Number(searchParams.t) : undefined;
  // ?case=icp: one use case alone, for the captures
  if (searchParams.case) {
    return (
      <main className="lp hs-alone">
        <CaseScene id={searchParams.case} time={time} label="" />
      </main>
    );
  }
  return (
    <LpAudience>
      <LpFitVars />
      <LpNav />
      <LpHero />
      <Base time={time} />
      <UseCases />
      <LpMarquee labelled />
    </LpAudience>
  );
}
