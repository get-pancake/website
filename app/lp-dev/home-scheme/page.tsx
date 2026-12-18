import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Base } from "@/components/sections/warehouse/Base";
import { CaseScene } from "@/components/sections/warehouse/Case";
import { Piece } from "@/components/sections/warehouse/pieces/Piece";
import { pageOf } from "@/components/sections/warehouse/use-cases/data";
import { PageScene } from "@/components/sections/warehouse/use-cases/PageScene";
import "@/app/_styles/landing-v3.css";
import "@/components/sections/warehouse/scheme.css";
import "@/components/sections/warehouse/use-cases/pages.css";

/** One scene of the homepage or of a use case page alone, to look at it and for the captures
 *  (scripts/home-scheme-stills.mjs). `?case=icp`: that use case. `?piece=robot`: that small thing.
 *  Neither: the warehouse. `t`: the moment to show, in seconds, and it stays there.
 *  Never in production (as app/lp-dev/stages). */
export const metadata: Metadata = { title: "Homepage scenes", robots: { index: false, follow: false } };

const DEV_OR_PREVIEW = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";

export default function HomeScenes({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  if (!DEV_OR_PREVIEW) notFound();
  const time = searchParams.t ? Number(searchParams.t) : undefined;
  if (searchParams.piece) {
    return (
      <main className="lp hs-alone">
        <Piece name={searchParams.piece} />
      </main>
    );
  }
  if (searchParams.case) {
    const page = pageOf(searchParams.case);
    return (
      <main className="lp hs-alone">
        {page && searchParams.case !== "ambassadors" ? <PageScene page={page} label="" time={time} /> : <CaseScene id={searchParams.case} time={time} label="" />}
      </main>
    );
  }
  return (
    <main className="lp">
      <Base time={time} />
    </main>
  );
}
