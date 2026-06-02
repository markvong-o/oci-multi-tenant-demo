import { NextResponse, type NextRequest } from "next/server";
import { getLiveOrgConfig } from "@/lib/okta/config";
import { handleCallback } from "@/lib/okta/oidc";
import { getSession } from "@/lib/session";

const PKCE_COOKIE = "okta-univ-app:pkce";

/**
 * GET /api/auth/callback — the single fixed redirect URI registered on
 * the OIDC app. Multi-tenancy is carried in the signed `state` (orgId +
 * returnTo), so one callback serves every org.
 *
 * Exchanges the code for tokens, verifies the id_token, writes the
 * encrypted session cookie, clears the PKCE cookie, and lands the user
 * back on the org surface they came from.
 */
export async function GET(req: NextRequest) {
  const cfg = getLiveOrgConfig();
  if (!cfg) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const params = req.nextUrl.searchParams;
  const error = params.get("error");
  if (error) {
    const desc = params.get("error_description") ?? error;
    return NextResponse.redirect(new URL(`/${cfg.orgId}?auth_error=${encodeURIComponent(desc)}`, req.url));
  }

  const code = params.get("code");
  const state = params.get("state");
  const codeVerifier = req.cookies.get(PKCE_COOKIE)?.value;

  if (!code || !state || !codeVerifier) {
    return NextResponse.redirect(new URL(`/${cfg.orgId}?auth_error=missing_callback_params`, req.url));
  }

  let result;
  try {
    result = await handleCallback(cfg, { code, state, codeVerifier });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "callback_failed";
    return NextResponse.redirect(new URL(`/${cfg.orgId}?auth_error=${encodeURIComponent(msg)}`, req.url));
  }

  const session = await getSession();
  session.user = result.user;
  session.idToken = result.idToken;
  session.signedInAt = new Date().toISOString();
  await session.save();

  const res = NextResponse.redirect(new URL(result.returnTo, req.url));
  res.cookies.delete(PKCE_COOKIE);
  return res;
}
