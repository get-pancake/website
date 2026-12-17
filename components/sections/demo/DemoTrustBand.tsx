import { LpCustomerLogo } from "@/components/sections/landing-v3/LpMarquee";
import { TRUST } from "./demo-copy";

/**
 * "Trusted by world-class revenue teams" and eight customer names, under the pitch.
 *
 * They stand still (2026-12-16). Until then the band was the homepage's moving strip, and a 584px
 * column showed four names out of twelve at a time. Two rows of four keep every name in view next to
 * the form. No YC mark here: "Backed by Y Combinator" over the headline is the only one.
 */
export function DemoTrustBand() {
  return (
    <section className="demo-trust" aria-labelledby="demo-trust-label">
      <p id="demo-trust-label" className="demo-trust__label">
        {TRUST.label}
      </p>
      <ul className="demo-trust__logos">
        {TRUST.logos.map((name) => (
          <li key={name}>
            <LpCustomerLogo name={name} />
          </li>
        ))}
      </ul>
    </section>
  );
}
