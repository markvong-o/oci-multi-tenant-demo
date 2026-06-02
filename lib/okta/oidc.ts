import "server-only";
import {
  SignJWT,
  jwtVerify,
  createRemoteJWKSet,
  decodeJwt,
} from "jose";
import { recordActivity } from "./activity";
import { sessionSecret } from "./config";
import type { LiveOrgConfig } from "./config";

/**
 * Raw OIDC authorization-code client (no SDK).
 *
 * Implemented with fetch + jose so every leg is explicit and shows up
 * in the API Activity panel — the whole point of the demo. Handles
 * discovery, PKCE, signed state, code exchange, and id_token
 * verification against the org's JWKS.
 */

interface Discovery {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  end_session_endpoint?: string;
}

const discoveryCache = new Map<string, { doc: Discovery; jwks: ReturnType<typeof createRemoteJWKSet> }>();

async function discover(issuer: string) {
  const cached = discoveryCache.get(issuer);
  if (cached) return cached;

  const url = `${issuer}/.well-known/openid-configuration`;
  const res = await fetch(url, { cache: "no-store", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`OIDC discovery failed (${res.status}) at ${url}`);
  const doc = (await res.json()) as Discovery;
  const jwks = createRemoteJWKSet(new URL(doc.jwks_uri));
  const entry = { doc, jwks };
  discoveryCache.set(issuer, entry);
  return entry;
}

/* ---- PKCE + state helpers ---- */

function b64url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateCodeVerifier(): string {
  return b64url(crypto.getRandomValues(new Uint8Array(48)));
}

async function codeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return b64url(new Uint8Array(digest));
}

const stateKey = () => new TextEncoder().encode(sessionSecret());

interface StateClaims {
  orgId: string;
  returnTo: string;
  nonce: string;
}

async function signState(claims: StateClaims): Promise<string> {
  return new SignJWT({ ...claims })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(stateKey());
}

async function verifyState(token: string): Promise<StateClaims> {
  const { payload } = await jwtVerify(token, stateKey());
  return { orgId: payload.orgId as string, returnTo: payload.returnTo as string, nonce: payload.nonce as string };
}

/* ---- Public API ---- */

export interface AuthorizeResult {
  url: string;
  codeVerifier: string;
}

export async function buildAuthorizeUrl(
  cfg: LiveOrgConfig,
  args: { orgId: string; returnTo: string },
): Promise<AuthorizeResult> {
  const { doc } = await discover(cfg.oidcIssuer);
  const codeVerifier = generateCodeVerifier();
  const nonce = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const state = await signState({ orgId: args.orgId, returnTo: args.returnTo, nonce });

  const params = new URLSearchParams({
    client_id: cfg.oidcClientId,
    response_type: "code",
    scope: cfg.oidcScopes.join(" "),
    redirect_uri: cfg.redirectUri,
    state,
    nonce,
    code_challenge: await codeChallenge(codeVerifier),
    code_challenge_method: "S256",
    // Force the hosted Sign-In Widget to render on every authorize, even
    // when an Okta session already exists. Without this, silent SSO bounces
    // straight to the callback and the (re-branded) widget is never shown —
    // which defeats the demo. Override via OKTA_OIDC_PROMPT (e.g. "none").
    prompt: process.env.OKTA_OIDC_PROMPT ?? "login",
  });

  return { url: `${doc.authorization_endpoint}?${params.toString()}`, codeVerifier };
}

export interface CallbackResult {
  user: { sub: string; name: string; email: string };
  idToken: string;
  returnTo: string;
  orgId: string;
}

export async function handleCallback(
  cfg: LiveOrgConfig,
  args: { code: string; state: string; codeVerifier: string },
): Promise<CallbackResult> {
  const claims = await verifyState(args.state);
  const { doc, jwks } = await discover(cfg.oidcIssuer);

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: args.code,
    redirect_uri: cfg.redirectUri,
    code_verifier: args.codeVerifier,
  });
  const basic = Buffer.from(`${cfg.oidcClientId}:${cfg.oidcClientSecret}`).toString("base64");

  const started = Date.now();
  const res = await fetch(doc.token_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      Authorization: `Basic ${basic}`,
    },
    body,
    cache: "no-store",
  });
  const durationMs = Date.now() - started;
  const tokens = (await res.json().catch(() => ({}))) as {
    id_token?: string;
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  recordActivity(claims.orgId, {
    source: "app",
    method: "POST",
    url: "/v1/token",
    status: res.status,
    durationMs,
    tokenSource: "fresh",
    summary: res.ok ? "Authorization code exchanged for tokens (PKCE)" : `Token exchange failed: ${tokens.error}`,
    curl: `curl -X POST ${doc.token_endpoint} \\
  -H "Authorization: Basic <base64(client_id:secret)>" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=authorization_code&code=<code>&code_verifier=<verifier>&redirect_uri=${encodeURIComponent(cfg.redirectUri)}"`,
  });

  if (!res.ok || !tokens.id_token) {
    throw new Error(`Token exchange failed (${res.status}): ${tokens.error_description ?? tokens.error ?? "unknown"}`);
  }

  // Verify the id_token signature, issuer, audience, and nonce.
  const { payload } = await jwtVerify(tokens.id_token, jwks, {
    issuer: doc.issuer,
    audience: cfg.oidcClientId,
  });
  if (payload.nonce !== claims.nonce) {
    throw new Error("id_token nonce mismatch");
  }

  return {
    user: {
      sub: String(payload.sub ?? ""),
      name: String(payload.name ?? payload.preferred_username ?? payload.email ?? "User"),
      email: String(payload.email ?? ""),
    },
    idToken: tokens.id_token,
    returnTo: claims.returnTo,
    orgId: claims.orgId,
  };
}

export async function buildLogoutUrl(cfg: LiveOrgConfig, idToken?: string): Promise<string> {
  const { doc } = await discover(cfg.oidcIssuer);
  if (!doc.end_session_endpoint) {
    return cfg.postLogoutRedirectUri;
  }
  const params = new URLSearchParams({ post_logout_redirect_uri: cfg.postLogoutRedirectUri });
  if (idToken) {
    params.set("id_token_hint", idToken);
    // sanity: ensure token is a JWT before sending
    try {
      decodeJwt(idToken);
    } catch {
      params.delete("id_token_hint");
    }
  }
  return `${doc.end_session_endpoint}?${params.toString()}`;
}
