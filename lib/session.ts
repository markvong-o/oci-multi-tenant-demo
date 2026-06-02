import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, sessionSecret } from "./okta/config";

/**
 * Encrypted, HttpOnly session for the real OIDC flow.
 *
 * Set on the auth-code callback, read by the per-org session
 * endpoint and cleared on logout. Mock orgs never touch this — they
 * keep the client-side sessionStorage mock in AuthProvider.
 */
export interface AppSession {
  user?: { sub: string; name: string; email: string };
  idToken?: string;
  signedInAt?: string;
}

function options(): SessionOptions {
  return {
    password: sessionSecret(),
    cookieName: SESSION_COOKIE_NAME,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getSession() {
  return getIronSession<AppSession>(await cookies(), options());
}
