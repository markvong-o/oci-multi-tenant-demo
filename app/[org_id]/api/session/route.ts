import { NextResponse, type NextRequest } from "next/server";
import { isLiveOrg } from "@/lib/okta/config";
import { getSession } from "@/lib/session";

/**
 * GET /[org_id]/api/session — read the current server session for the
 * live org. The client AuthProvider polls this to hydrate state after
 * the OIDC redirect lands. Mock orgs never call it (they keep their
 * client-side sessionStorage mock).
 */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ org_id: string }> }) {
  const { org_id } = await ctx.params;

  if (!isLiveOrg(org_id)) {
    return NextResponse.json({ live: false, user: null });
  }

  const session = await getSession();
  return NextResponse.json({
    live: true,
    user: session.user ?? null,
    signedInAt: session.signedInAt ?? null,
  });
}
