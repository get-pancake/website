import type { Metadata } from "next";

import { SITE_ORIGIN } from "@/lib/site-config.mjs";

/**
 * Share-card metadata (og:* and twitter:*) for every route, in one place
 * (2026-10-07, audit 8.1).
 *
 * Why a helper: Next 14 replaces a parent's `openGraph` and `twitter` objects
 * wholesale when a route sets its own, so a field set only in the root layout
 * (twitter:site, og:locale) vanishes on every page with its own card. Spread
 * `...social({...})` into a route's metadata instead of writing the two
 * blocks by hand.
 *
 * No `%s · Pancake` title template on purpose: page titles already carry their
 * own brand, before or after their words.
 */

/** The brand X account: the footers' x.com/pancakegtm link and the Organization sameAs.
 *  2026-10-29 (founder): @pancakegtm, the main account since Feb 2025; it replaced
 *  @getpancake_ai, a separate account opened in Oct 2026. */
export const X_HANDLE = "@pancakegtm";

/** Date the card URL so social clients fetch the new artwork when the headline changes.
 *  2026-12-17: the founder's H1 (LpHero.tsx), "Switch them too": the Dec 14 card with its headline erased
 *  to the cream and the new one set in the H1's font and tracking, 82 px on two lines; logo and rainbow
 *  untouched. */
export const OG_IMAGE = "/og-image-2026-12-17.png";
export const OG_IMAGE_ALT = "The simplest way to turn your data into revenue";
/** The homepage's <title> and its share title: the name, then the H1 (app/page.tsx says why). */
export const HOME_TITLE = `Pancake | ${OG_IMAGE_ALT}`;

export type SocialImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  type?: string;
};

/** The default card, with the size and type both platforms read. */
export const DEFAULT_SOCIAL_IMAGE: SocialImage = {
  url: OG_IMAGE,
  alt: OG_IMAGE_ALT,
  width: 1200,
  height: 630,
  type: "image/png",
};

type SocialInput = {
  /** Route path ("" for the homepage, "/pricing"…). Omit it only in the root
   *  layout: an og:url there would be inherited by every route without a card. */
  path?: string;
  title: string;
  description: string;
  /** Defaults to the shared homepage card. Pass the alt of the image actually shown. */
  image?: SocialImage;
  /** Blog posts: og:type "article" plus its dates and byline. */
  article?: { publishedTime?: string; modifiedTime?: string; authors?: string[] };
};

export function social({
  path,
  title,
  description,
  image,
  article,
}: SocialInput): Pick<Metadata, "openGraph" | "twitter"> {
  const card = { ...DEFAULT_SOCIAL_IMAGE, ...image };
  const shared = {
    ...(path !== undefined && { url: `${SITE_ORIGIN}${path}` }),
    title,
    description,
    siteName: "Pancake",
    locale: "en_US",
    images: [card],
  };
  return {
    openGraph: article ? { ...shared, type: "article", ...article } : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      title,
      description,
      images: [card],
    },
  };
}
