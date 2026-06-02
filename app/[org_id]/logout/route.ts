import { NextResponse, type NextRequest } from "next/server";
import { getLiveOrgConfig, isLiveOrg } from "@/lib/okta/config";
import { buildLogoutUrl } from "@/lib/okta/oidc";
import { getSession } from "@/lib/session";

/**
 * GET /[org_id]/logout — clear the local session and run RP-initiated
 * logout against Okta, returning to the configured post-logout URI.
 * Mock orgs have no server session, so they just bounce home.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ org_id: string }> }) {
  const { org_id } = await ctx.params;
  const cfg = getLiveOrgConfig();

  if (!cfg || !isLiveOrg(org_id)) {
    return NextResponse.redirect(new URL(`/${org_id}`, req.url));
  }

  const session = await getSession();
  const idToken = session.idToken;
  session.destroy();

  const logoutUrl = await buildLogoutUrl(cfg, idToken);
  return NextResponse.redirect(logoutUrl);
}
