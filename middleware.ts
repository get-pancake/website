import { NextResponse, type NextRequest } from "next/server";

import { GOOGLE_TAG_MANAGER_ID } from "@/lib/analytics/vendor-config";
import { googleTagGatewayRequestHeaders, googleTagGatewayUpstream } from "@/lib/analytics/google-tag-gateway.mjs";
import { kitchenStyle } from "@/components/sections/landing-v3/kitchen/overlay-style.mjs";
import { headScripts, linkedInScript } from "@/lib/analytics/layout-scripts";
import { blogPolicy, blogSources } from "@/lib/document-policy.mjs";

const sources = blogSources(linkedInScript ? [...headScripts, linkedInScript] : headScripts, kitchenStyle);

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/blog" || path.startsWith("/blog/")) {
    if (process.env.NODE_ENV !== "production" || path === "/blog/rss.xml") return NextResponse.next();

    // Next reads the nonce from the request when rendering its scripts. Never reuse the document.
    const headers = new Headers(request.headers);
    const policy = blogPolicy(await sources);
    headers.set("Content-Security-Policy", policy);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("Content-Security-Policy", policy);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // Only the Google tag gateway forwards location to the upstream endpoint.
  const upstream = googleTagGatewayUpstream(GOOGLE_TAG_MANAGER_ID, request.nextUrl.pathname, request.nextUrl.search);
  if (upstream === null) return NextResponse.next();
  return NextResponse.rewrite(upstream, {
    request: { headers: googleTagGatewayRequestHeaders(GOOGLE_TAG_MANAGER_ID, request.headers) },
  });
}

// GOOGLE_TAG_GATEWAY_PATH, repeated: Next reads the matcher at build time and needs literals
// (scripts/google-tag-gateway.test.mjs checks they agree).
export const config = {
  matcher: ["/pk7x", "/pk7x/:path*", "/blog/:path*"],
};
