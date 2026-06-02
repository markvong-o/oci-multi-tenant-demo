import { NextResponse, type NextRequest } from "next/server";
import { getLiveOrgConfig, isLiveOrg } from "@/lib/okta/config";
import { buildAuthorizeUrl } from "@/lib/okta/oidc";

const PKCE_COOKIE = "okta-univ-app:pkce";

/** Returns a safe, app-relative return path (blocks open redirects). */
function safeReturnTo(raw: string | null, orgId: string): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return `/${orgId}`;
}

/**
 * GET /[org_id]/login — start the real OIDC authorization-code flow.
 * Mock orgs never reach here (AuthGate routes them to /signin instead).
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ org_id: string }> }) {
  const { org_id } = await ctx.params;
  const cfg = getLiveOrgConfig();

  if (!cfg || !isLiveOrg(org_id)) {
    return NextResponse.redirect(new URL(`/${org_id}/signin`, req.url));
  }

  const returnTo = safeReturnTo(req.nextUrl.searchParams.get("return_to"), org_id);

  let url: string;
  let codeVerifier: string;
  try {
    ({ url, codeVerifier } = await buildAuthorizeUrl(cfg, { orgId: org_id, returnTo }));
  } catch (err) {
    const msg = err instanceof Error ? err.message : "authorize_failed";
    return NextResponse.redirect(new URL(`/${org_id}?auth_error=${encodeURIComponent(msg)}`, req.url));
  }

  const res = NextResponse.redirect(url);
  res.cookies.set(PKCE_COOKIE, codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
