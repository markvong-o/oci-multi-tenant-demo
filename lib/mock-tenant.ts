import { getLiveOrgConfig, hasM2M } from "./okta/config";
import type {
  ApiActivityEntry,
  AppConfig,
  SessionEntry,
  TenantRecord,
} from "./types";

/**
 * In-process mock tenant store.
 *
 * The PRD calls for per-org JSON files with atomic writes; that
 * shape is preserved here as a Map keyed by orgId. The same data
 * layer would be swapped for fs-based or MongoDB persistence in
 * a follow-up — components only depend on the function surface.
 */

/**
 * Default app loadout — a single demo app with three protocol
 * variants the operator can toggle inline. FinServe + Atlas Bank
 * is the opening pairing because it tells the strongest CIAM
 * story for first impressions.
 */
const DEFAULT_APP: AppConfig = {
  name: "Universal Demo App",
  vertical: "finserve",
  brandId: "atlas-bank",
  useCase: "banking",
  activeVariant: 0,
  variants: [
    {
      id: "client-pkce",
      label: "Client PKCE",
      protocol: "oidc-pkce-client",
      implementation: "@okta/okta-react + @okta/okta-auth-js",
      clientId: "0oa01demo_clientpkce",
      scopes: ["openid", "profile", "email"],
      redirectUri: "/login/callback",
    },
    {
      id: "okta-auth-js",
      label: "okta-auth-js (direct)",
      protocol: "oidc-pkce-client",
      implementation: "@okta/okta-auth-js (no React bindings)",
      clientId: "0oa02demo_authjs",
      scopes: ["openid", "profile", "email"],
      redirectUri: "/login/callback",
    },
    {
      id: "server-auth-code",
      label: "Server auth-code",
      protocol: "oidc-auth-code",
      implementation: "Confidential client — server-side auth code",
      clientId: "0oa03demo_confidential",
      clientSecret: "•••• rotates via M2M",
      scopes: ["openid", "profile", "email", "offline_access"],
      redirectUri: "/login/callback",
    },
  ],
};

function defaultTenant(orgId: string): TenantRecord {
  return {
    orgId,
    orgDomain: `${orgId}.oktapreview.com`,
    displayName: orgId
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" "),
    defaultVertical: "finserve",
    authServer: "default",
    app: DEFAULT_APP,
    features: {
      slo: true,
      universalLogout: true,
      ssf: false,
      dpop: false,
      ciba: false,
      fga: false,
      scim: true,
      captcha: false,
      stepUp: true,
    },
    siwLayout: "default",
  };
}

const tenants = new Map<string, TenantRecord>();

/**
 * Overlays real-Okta connection details onto the tenant record when
 * the orgId matches the configured live org. Mock fields (app,
 * features, layout) are preserved so the operator still drives the
 * experience the same way; only the connection identity changes.
 */
function applyLiveOverlay(t: TenantRecord): TenantRecord {
  const cfg = getLiveOrgConfig();
  if (!cfg || cfg.orgId !== t.orgId) return t;

  let host = t.orgDomain;
  try {
    host = new URL(cfg.orgUrl).host;
  } catch {
    /* keep mock domain on a malformed URL */
  }

  return {
    ...t,
    orgDomain: host,
    live: {
      issuer: cfg.oidcIssuer,
      oidcClientId: cfg.oidcClientId,
      brandPushEnabled: hasM2M(cfg),
    },
  };
}

export function getTenant(orgId: string): TenantRecord {
  let t = tenants.get(orgId);
  if (!t) {
    t = defaultTenant(orgId);
    tenants.set(orgId, t);
  }
  return applyLiveOverlay(t);
}

export function listTenants(): TenantRecord[] {
  return Array.from(tenants.values());
}

export function updateTenant(
  orgId: string,
  patch: Partial<TenantRecord>,
): TenantRecord {
  const current = getTenant(orgId);
  const next = { ...current, ...patch };
  tenants.set(orgId, next);
  return next;
}

/* ------------------------------------------------------------
 * Mock observability data — deliberately deterministic so the
 * panels render with realistic content on first paint.
 * ----------------------------------------------------------*/

export function mockApiActivity(): ApiActivityEntry[] {
  return [
    {
      id: "act_001",
      timestamp: "2026-05-26T13:42:11.382Z",
      source: "manage",
      method: "POST",
      url: "/oauth2/v1/token",
      status: 200,
      durationMs: 142,
      scopes: ["okta.brands.manage", "okta.apps.read"],
      tokenSource: "fresh",
      curl: `curl -X POST https://acme.oktapreview.com/oauth2/v1/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=client_credentials&scope=okta.brands.manage okta.apps.read"`,
      summary: "M2M token acquired (client_credentials, DPoP off)",
    },
    {
      id: "act_002",
      timestamp: "2026-05-26T13:42:11.612Z",
      source: "brand",
      method: "GET",
      url: "/api/v1/brands",
      status: 200,
      durationMs: 88,
      scopes: ["okta.brands.manage"],
      tokenSource: "cached",
      curl: `curl https://acme.oktapreview.com/api/v1/brands \\
  -H "Authorization: Bearer eyJhbGciOi..."`,
      summary: "Brand inventory fetched",
    },
    {
      id: "act_003",
      timestamp: "2026-05-26T13:42:14.001Z",
      source: "app",
      method: "POST",
      url: "/oauth2/default/v1/authorize",
      status: 302,
      durationMs: 31,
      tokenSource: "fresh",
      curl: `# PKCE authorize — redirect handled in browser
https://acme.oktapreview.com/oauth2/default/v1/authorize?response_type=code&client_id=0oa01demo_clientpkce&...`,
      summary: "Authorize redirect (PKCE)",
    },
    {
      id: "act_004",
      timestamp: "2026-05-26T13:42:18.214Z",
      source: "ssf",
      method: "POST",
      url: "/ssf/events",
      status: 202,
      durationMs: 56,
      curl: `curl -X POST https://demo.example/ssf/events \\
  -H "Content-Type: application/secevent+jwt" \\
  --data "<SET>"`,
      summary: "SSF SET delivered (session-revoked)",
    },
  ];
}

export function mockSessions(): SessionEntry[] {
  return [
    {
      id: "sess_a1b2",
      user: "morgan.lee@acme.com",
      app: "Universal Demo App",
      protocol: "oidc-pkce-client",
      startedAt: "2026-05-26T13:30:02Z",
      ip: "10.4.21.119",
      factors: ["password", "okta_verify_push"],
    },
    {
      id: "sess_c3d4",
      user: "ada.patel@acme.com",
      app: "Universal Demo App",
      protocol: "oidc-auth-code",
      startedAt: "2026-05-26T13:34:55Z",
      ip: "10.4.21.84",
      factors: ["password", "webauthn"],
    },
  ];
}
