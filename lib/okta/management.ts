import "server-only";
import { SignJWT, importJWK, importPKCS8, type JWK } from "jose";
import { recordActivity } from "./activity";
import type { LiveOrgConfig } from "./config";

/**
 * Okta Management API client.
 *
 * Auth is OAuth 2.0 client_credentials with a private_key_jwt client
 * assertion (no shared secret on the wire), requesting okta.* admin
 * scopes from the ORG authorization server. okta.brands.manage is an
 * Okta API scope, so the token endpoint is `{orgUrl}/oauth2/v1/token`
 * (the org AS), NOT a custom authorization server.
 *
 * Every call is recorded to the per-org activity log so the demo's
 * API Activity panel reflects real traffic.
 *
 * VERIFY at implementation against current docs: the default client
 * assertion signing algorithm Okta expects for your service app
 * (RS256 vs ES256). Override via OKTA_M2M_ALG if needed.
 */

interface CachedToken {
  accessToken: string;
  expiresAt: number; // epoch ms
}

const tokenCache = new Map<string, CachedToken>();

function tokenEndpoint(cfg: LiveOrgConfig): string {
  return `${cfg.orgUrl}/oauth2/v1/token`;
}

async function buildClientAssertion(cfg: LiveOrgConfig): Promise<string> {
  const alg = (process.env.OKTA_M2M_ALG ?? "RS256").trim();
  const raw = cfg.m2mPrivateKey.trim();

  const key = raw.startsWith("{")
    ? await importJWK(JSON.parse(raw) as JWK, alg)
    : await importPKCS8(raw, alg);

  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg })
    .setIssuer(cfg.m2mClientId)
    .setSubject(cfg.m2mClientId)
    .setAudience(tokenEndpoint(cfg))
    .setIssuedAt(now)
    .setExpirationTime(now + 300)
    .setJti(crypto.randomUUID())
    .sign(key);
}

/** Acquires (and caches) an M2M access token for the Management API. */
export async function getM2MToken(orgId: string, cfg: LiveOrgConfig): Promise<string> {
  const cacheKey = `${cfg.m2mClientId}:${cfg.m2mScopes.join(" ")}`;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.accessToken;
  }

  const assertion = await buildClientAssertion(cfg);
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: cfg.m2mScopes.join(" "),
    client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
    client_assertion: assertion,
  });

  const url = tokenEndpoint(cfg);
  const started = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body,
    cache: "no-store",
  });
  const durationMs = Date.now() - started;
  const json = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
    error_description?: string;
  };

  recordActivity(orgId, {
    source: "m2m",
    method: "POST",
    url: "/oauth2/v1/token",
    status: res.status,
    durationMs,
    scopes: cfg.m2mScopes,
    tokenSource: "fresh",
    summary: res.ok
      ? "M2M token acquired (client_credentials · private_key_jwt)"
      : `M2M token failed: ${json.error ?? res.status}`,
    curl: `curl -X POST ${url} \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=client_credentials" \\
  -d "scope=${cfg.m2mScopes.join(" ")}" \\
  -d "client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer" \\
  -d "client_assertion=<signed JWT>"`,
  });

  if (!res.ok || !json.access_token) {
    throw new Error(
      `M2M token request failed (${res.status}): ${json.error_description ?? json.error ?? "unknown"}`,
    );
  }

  tokenCache.set(cacheKey, {
    accessToken: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
  });
  return json.access_token;
}

export interface OktaFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  raw: string;
}

/**
 * Authenticated Management API request. `path` is relative to the org
 * base (e.g. "/api/v1/brands"). `body` may be JSON (serialized here)
 * or a FormData for multipart asset uploads.
 */
export async function oktaFetch<T = unknown>(
  orgId: string,
  cfg: LiveOrgConfig,
  method: string,
  path: string,
  options: { body?: unknown; source?: string; summary?: string } = {},
): Promise<OktaFetchResult<T>> {
  const token = await getM2MToken(orgId, cfg);
  const url = `${cfg.orgUrl}${path}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  let payload: BodyInit | undefined;
  if (options.body instanceof FormData) {
    payload = options.body; // browser/undici sets multipart boundary
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(options.body);
  }

  const started = Date.now();
  const res = await fetch(url, { method, headers, body: payload, cache: "no-store" });
  const durationMs = Date.now() - started;
  const raw = await res.text();
  let data: T | null = null;
  try {
    data = raw ? (JSON.parse(raw) as T) : null;
  } catch {
    data = null;
  }

  recordActivity(orgId, {
    source: options.source ?? "brand",
    method,
    url: path,
    status: res.status,
    durationMs,
    scopes: cfg.m2mScopes,
    tokenSource: "cached",
    summary:
      options.summary ?? `${method} ${path} → ${res.status}`,
    curl: `curl -X ${method} ${url} \\
  -H "Authorization: Bearer <access_token>"${
    options.body && !(options.body instanceof FormData)
      ? ` \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(options.body).slice(0, 600)}'`
      : ""
  }`,
  });

  return { ok: res.ok, status: res.status, data, raw };
}
