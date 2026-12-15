import { CompareAlternatives } from "@/components/sections/compare/CompareAlternatives";
import { CompareHubGrid } from "@/components/sections/compare/CompareHubGrid";
import { compareJsonLd } from "@/components/sections/compare/compare-jsonld";
import { LpCta } from "@/components/sections/landing-v3/LpCta";
import { LpFitVars } from "@/components/sections/landing-v3/LpFitVars";
import { LpFooter } from "@/components/sections/landing-v3/LpFooter";
import { LpNav } from "@/components/sections/landing-v3/LpNav";
import { serializeJsonLd } from "@/lib/json-ld";

/** Build or buy, a worked example, tool directory and account data guides. */
export function ComparePage() {
  return (
    // No id here: the skip link's #main-content target is the head section, past the nav.
    <main className="lp lp-vx lp-vx-compare">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(compareJsonLd()) }} />
      {/* --lp-fit for the CTA slivers (iOS cqw-in-trig workaround) */}
      <LpFitVars />
      <LpNav />
      <CompareHubGrid />
      <CompareAlternatives />
      <LpCta title="Bring a real workflow" body="Show us your tools and the decision you want your team to make. We’ll walk through it together." note={null} />
      <LpFooter />
    </main>
  );
}
