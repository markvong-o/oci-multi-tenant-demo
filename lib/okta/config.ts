/**
 * Env-backed "live org" configuration.
 *
 * The demo runs with zero credentials by default: every `/[org_id]`
 * segment is served from the in-memory mock store. When the env
 * names a single live org (OKTA_LIVE_ORG_ID) and the required Okta
 * credentials are present, that one org switches to real OIDC login
 * and real Management API branding pushes. Every other org stays
 * fully mocked, so a presenter can always fall back offline.
 *
 * Nothing here throws at import time — validation is lazy so a
 * missing/partial env never breaks the mock experience.
 */

export interface LiveOrgConfig {
  /** The `/[org_id]` URL segment that maps to the real Okta org. */
  orgId: string;
  /** Org base URL (custom domain), e.g. https://login.acme-demo.com. Used for Management API + org-AS M2M token. */
  orgUrl: string;
  /** OIDC issuer for end-user login (org AS or a custom authorization server). */
  oidcIssuer: string;
  oidcClientId: string;
  oidcClientSecret: string;
  /** Single fixed redirect URI registered on the OIDC app. */
  redirectUri: string;
  postLogoutRedirectUri: string;
  oidcScopes: string[];
  /** M2M service app (client_credentials + private_key_jwt) for the Management API. */
  m2mClientId: string;
  /** Private key for the client assertion — PEM (PKCS8) or a JWK JSON string. */
  m2mPrivateKey: string;
  m2mScopes: string[];
  /** Optional pins; discovered at runtime when absent. */
  brandId?: string;
  themeId?: string;
}

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim().length > 0 ? v.trim() : undefined;
}

function splitScopes(raw: string | undefined, fallback: string[]): string[] {
  if (!raw) return fallback;
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Returns the live-org config when fully present, else null.
 * Used both to decide live-vs-mock and to read connection details.
 */
export function getLiveOrgConfig(): LiveOrgConfig | null {
  const orgId = env("OKTA_LIVE_ORG_ID");
  const orgUrl = env("OKTA_ORG_URL");
  const oidcIssuer = env("OKTA_OIDC_ISSUER") ?? orgUrl;
  const oidcClientId = env("OKTA_OIDC_CLIENT_ID");
  const oidcClientSecret = env("OKTA_OIDC_CLIENT_SECRET");
  const redirectUri = env("OKTA_REDIRECT_URI");
  const m2mClientId = env("OKTA_M2M_CLIENT_ID");
  const m2mPrivateKey = env("OKTA_M2M_PRIVATE_KEY");

  // Minimum viable: an org id, an org URL, and OIDC login creds.
  if (!orgId || !orgUrl || !oidcIssuer || !oidcClientId || !oidcClientSecret || !redirectUri) {
    return null;
  }

  return {
    orgId,
    orgUrl: orgUrl.replace(/\/$/, ""),
    oidcIssuer: oidcIssuer.replace(/\/$/, ""),
    oidcClientId,
    oidcClientSecret,
    redirectUri,
    postLogoutRedirectUri:
      env("OKTA_POST_LOGOUT_REDIRECT_URI") ?? `${(env("APP_BASE_URL") ?? "http://localhost:3000").replace(/\/$/, "")}/${orgId}`,
    oidcScopes: splitScopes(env("OKTA_OIDC_SCOPES"), ["openid", "profile", "email"]),
    m2mClientId: m2mClientId ?? "",
    m2mPrivateKey: m2mPrivateKey ?? "",
    m2mScopes: splitScopes(env("OKTA_M2M_SCOPES"), ["okta.brands.manage"]),
    brandId: env("OKTA_BRAND_ID"),
    themeId: env("OKTA_THEME_ID"),
  };
}

/** True when the given URL segment is the configured, credentialed live org. */
export function isLiveOrg(orgId: string): boolean {
  const cfg = getLiveOrgConfig();
  return !!cfg && cfg.orgId === orgId;
}

/** True when M2M (branding push) is configured for the live org. */
export function hasM2M(cfg: LiveOrgConfig | null): cfg is LiveOrgConfig {
  return !!cfg && !!cfg.m2mClientId && !!cfg.m2mPrivateKey;
}

export const SESSION_COOKIE_NAME = "okta-univ-app:session";

export function sessionSecret(): string {
  return (
    env("SESSION_COOKIE_SECRET") ??
    // Dev-only fallback so the app boots without a secret; never use in prod.
    "dev-only-insecure-session-secret-change-me-please-32+"
  );
}

export function appBaseUrl(): string {
  return (env("APP_BASE_URL") ?? "http://localhost:3000").replace(/\/$/, "");
}
