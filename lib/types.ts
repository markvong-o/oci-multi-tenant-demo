import type { SiwLayoutId } from "./siw-layouts";
import type { UseCaseId } from "./use-cases";
import type { VerticalId } from "./verticals";

/**
 * Domain types shared across the Universal App.
 *
 * The runtime currently uses a mocked, in-process tenant store
 * (see `lib/mock-tenant.ts`) so the demo can run with zero
 * infrastructure. The shapes below mirror the per-org JSON files
 * described in the PRD so swapping to a real persistence layer is
 * a single-file change.
 */

export type AuthProtocol =
  | "oidc-pkce-client"
  | "oidc-pkce-server"
  | "oidc-auth-code"
  | "saml";

/**
 * One auth-integration variant the demo can render.
 *
 * The single demo app ships three of these so the operator can
 * toggle between Client PKCE, direct okta-auth-js, and server-side
 * auth code without leaving the surface. In a real Okta org each
 * variant maps to its own OIDC client.
 */
export interface ProtocolVariant {
  id: string;
  label: string;
  protocol: AuthProtocol;
  implementation: string;
  clientId: string;
  clientSecret?: string;
  scopes: string[];
  redirectUri: string;
}

export interface AppConfig {
  name: string;
  /** Visual theme tokens applied to the app surface and SIW. */
  vertical: VerticalId;
  /** Customer identity (name + logo mark) shown in the SIW + AppSettingsPanel. */
  brandId: string;
  /** Business context driving copy and mock data. */
  useCase: UseCaseId;
  /** Auth integration variants the operator can toggle live. */
  variants: ProtocolVariant[];
  /** Index into `variants` for the currently active integration. */
  activeVariant: number;
}

export interface FeatureFlags {
  slo: boolean;
  universalLogout: boolean;
  ssf: boolean;
  dpop: boolean;
  ciba: boolean;
  fga: boolean;
  scim: boolean;
  captcha: boolean;
  stepUp: boolean;
}

/**
 * Real-Okta connection details, populated only for the configured
 * live org (see `lib/okta/config.ts`). Mock orgs leave this
 * undefined and keep their simulated flows. Secrets never leave the
 * server, so only non-sensitive identifiers are surfaced here.
 */
export interface LiveTenantConnection {
  issuer: string;
  oidcClientId: string;
  /** Whether M2M branding push is configured (drives the "Push to Okta" UI). */
  brandPushEnabled: boolean;
}

export interface TenantRecord {
  orgId: string;
  orgDomain: string;
  displayName: string;
  /**
   * Seed vertical for newly onboarded apps. Org chrome stays in the
   * neutral Okta theme; the active app's vertical lives on `app.vertical`.
   */
  defaultVertical: VerticalId;
  authServer: string;
  app: AppConfig;
  features: FeatureFlags;
  siwLayout: SiwLayoutId;
  /** Present only for the configured live Okta org; undefined for mock orgs. */
  live?: LiveTenantConnection;
}

export interface ApiActivityEntry {
  id: string;
  timestamp: string;
  source: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  scopes?: string[];
  tokenSource?: "cached" | "fresh";
  curl: string;
  summary: string;
}

export interface SessionEntry {
  id: string;
  user: string;
  app: string;
  protocol: AuthProtocol;
  startedAt: string;
  ip: string;
  factors: string[];
}
