import type { Metadata, Viewport } from "next";

import { ProductPage } from "@/components/sections/warehouse/product/ProductPage";
import { PRODUCT_LINE, PRODUCT_PATH, PRODUCT_TITLE } from "@/components/sections/warehouse/product/words";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/components/sections/warehouse/scheme.css";
import "@/components/sections/warehouse/use-cases/pages.css";
import "@/components/sections/warehouse/product/product.css";

/** /product: what Pancake is, what goes in, what comes out and how to start. */
const URL = `${SITE_ORIGIN}${PRODUCT_PATH}`;
const TITLE = "Product | Pancake";
const DESCRIPTION = `${PRODUCT_TITLE}. ${PRODUCT_LINE}`;

export const viewport: Viewport = { themeColor: "#fbf6f1" };
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  ...social({ path: PRODUCT_PATH, title: TITLE, description: DESCRIPTION }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": URL,
  url: URL,
  name: PRODUCT_TITLE,
  description: DESCRIPTION,
  inLanguage: "en-US",
  isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
};

export default function Product() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <ProductPage />
    </>
  );
}
