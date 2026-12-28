import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { hrefOf, pageOf, titleOf, USE_CASE_PAGES, USE_CASES_PATH } from "@/components/sections/warehouse/use-cases/data";
import { UseCasePage } from "@/components/sections/warehouse/use-cases/UseCasePage";
import { serializeJsonLd } from "@/lib/json-ld";
import { SITE_ORIGIN } from "@/lib/site-config.mjs";
import { social } from "@/lib/social-meta";
import "@/app/_styles/landing-v3.css";
import "@/components/sections/warehouse/scheme.css";
import "@/components/sections/warehouse/use-cases/pages.css";
import "@/components/sections/warehouse/use-cases/blocks.css";

/** /use-cases/<slug>: one use case of the menu. The words are in warehouse/use-cases/data.ts. */
type Props = { params: Promise<{ slug: string }> };

export const viewport: Viewport = { themeColor: "#fbf6f1" };
export const dynamicParams = false;
export const generateStaticParams = () => USE_CASE_PAGES.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageOf((await params).slug);
  if (!page) return {};
  const path = hrefOf(page);
  const title = `${titleOf(page)} | Pancake`;
  return {
    title,
    description: page.lede,
    alternates: { canonical: `${SITE_ORIGIN}${path}` },
    ...social({ path, title, description: page.lede }),
  };
}

export default async function Page({ params }: Props) {
  const page = pageOf((await params).slug);
  if (!page) notFound();
  const url = `${SITE_ORIGIN}${hrefOf(page)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: titleOf(page),
        description: page.lede,
        inLanguage: "en-US",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
          { "@type": "ListItem", position: 2, name: "Use cases", item: `${SITE_ORIGIN}${USE_CASES_PATH}` },
          { "@type": "ListItem", position: 3, name: titleOf(page), item: url },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <UseCasePage page={page} />
    </>
  );
}
