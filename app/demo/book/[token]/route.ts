import { NextResponse } from "next/server";
import { DEMO_CALL } from "@/lib/booking";

/**
 * /demo/book/<token>: the link in the invitations sent before 2026-12-07,
 * when this site kept the review queue and checked each token. Invitations
 * now link to the demo call itself (lib/demo-invitation.ts), which is public,
 * so an old link still opens it, with no lookup. A server redirect keeps site
 * analytics off the old secret address.
 */
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const headers = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (!/^[a-f0-9]{64}$/.test((await params).token))
    return new Response("Invitation unavailable.", { status: 404, headers });
  return new NextResponse(null, {
    status: 303,
    headers: { ...headers, Location: DEMO_CALL.url },
  });
}
