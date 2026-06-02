# Okta Universal App — Product Requirements Document

## Product Overview

**Okta Universal App** is a multi-tenant demonstration platform showcasing Okta's Customer Identity (CIAM) and Workforce extensibility features. It serves multiple sub-applications with distinct authentication models from a single server, allowing solution engineers, partners, and customers to experience the breadth of Okta's identity capabilities through realistic, vertically-themed user interfaces.

The primary objective is to show Okta as the fabric that weaves a multiple-application framework together; these applications represent modern and legacy frameworks side-by-side. With mindful integrations of the core products and a path to show how additional products extend the customer's reach (MFA / API / ITP / LCM / AI).

The platform is designed as a **Sales Demo & learning tool** — every app exposes its OIDC/SAML configuration transparently, logs API interactions, and demonstrates how Okta weaves discrete user experiences together under a unified identity layer.

### Core Outcomes Demonstrated

The platform is structured around demonstrating the full value of the Okta platform across these key outcome areas:

- **Single Sign-On (SSO)**
  - _What We Show:_ One identity across 9+ apps — OIDC PKCE, server-side OIDC, SAML — with silent session probes, login hints, and seamless cross-app navigation from the Portal
  - _Platform Capabilities:_ Federation, session management, protocol flexibility

- **Embedded & Custom Login Patterns**
  - _What We Show:_ Side-by-side comparison of Okta-hosted login (redirect) alongside fully embedded authentication — custom login forms powered by the JavaScript SDK (okta-auth-js), Identity Engine IDX API interaction model, and Direct Authentication APIs (OOB, MFA, password grant) — all coexisting within the same multi-app environment and sharing a single Okta session
  - _Platform Capabilities:_ Sign-In Widget (hosted & embedded modes), okta-auth-js SDK, IDX API (interaction code flow), Direct Authentication API, custom domain parity between hosted and embedded experiences

- **Branded End-User Experience (Design Tokens & Theming)**
  - _What We Show:_ Every app delivers a fully white-labeled, on-brand experience using design tokens (CSS custom properties), Tailwind v4 utility classes, and per-vertical color palettes — login pages, app chrome, and content all reflect the customer's brand identity while Okta handles the identity plumbing underneath. Users move across 9+ apps and never see a jarring brand break
  - _Platform Capabilities:_ Brand API (logo, colors, favicon), Sign-In Widget theming, custom domains for seamless URL branding, per-app design token propagation ensuring Okta-powered pages are indistinguishable from the customer's own UI

- **Onboarding & Self-Service Registration**
  - _What We Show:_ Self-service org discovery, progressive profile enrichment, configurable sign-in widget layouts (default/minimal), branded login experiences per vertical
  - _Platform Capabilities:_ Sign-In Widget customization, Brand API, custom domains

- **Account Recovery & Self-Service**
  - _What We Show:_ Password reset flows, authenticator enrollment management, inline profile editing, session awareness across apps
  - _Platform Capabilities:_ Self-service recovery, authenticator policies, user management API

- **Adaptive MFA & Step-Up**
  - _What We Show:_ ACR/AMR-based step-up for sensitive transactions (transfer money, admin actions), per-app assurance requirements, authenticator inventory in Settings
  - _Platform Capabilities:_ Adaptive policies, step-up authentication, factor sequencing

- **Front-End + Protected API Security Model**
  - _What We Show:_ The complete security architecture of a modern SPA backed by protected APIs — front-end apps acquire access tokens (via PKCE or server-side flows), attach them as Bearer tokens to API calls, and the resource server validates token signatures, audience, scopes, and expiration before serving data. Demonstrates the separation of concerns: the front-end handles UX, Okta issues tokens with precise scopes, and the API layer enforces authorization independently — no session cookies crossing trust boundaries
  - _Platform Capabilities:_ OAuth 2.0 resource server pattern, access token audience/scope enforcement, token introspection, API access policies, per-app scope configuration, confidential vs. public client security postures

- **API Security & Token Management**
  - _What We Show:_ M2M client_credentials with DPoP proof-of-possession, scope-aware token caching, resource server validation, per-app scope configuration
  - _Platform Capabilities:_ OAuth 2.0 token binding, API access management, DPoP

- **Securing AI & Automation**
  - _What We Show:_ M2M token flows for service-to-service calls, fine-grained scope enforcement, API activity observability with full request/response logging
  - _Platform Capabilities:_ Machine identity, least-privilege scopes, audit trails

- **Identity Threat Protection (ITP) — Threat Signals & Response**
  - _What We Show:_ Full signal-to-action lifecycle — ingest risk signals from Okta (entity risk level changes, session anomalies, credential compromise events) via the Shared Signals Framework (SSF/SET), evaluate them against active sessions, and execute automated response: Universal Logout propagating across all apps in real time, per-app token revocation, Okta IdP session termination, and SLO event cascades visible to the end user. Demonstrates both the receiving side (apps as SSF consumers reacting to Okta-originated risk events) and the transmitting side (apps as SSF producers reporting suspicious activity back to Okta)
  - _Platform Capabilities:_ Continuous access evaluation, SSF/CAEP event streams (Security Event Tokens), entity risk scoring, session intelligence, Universal Logout, token revocation, bi-directional shared signals (receiver + transmitter)

- **Lifecycle Management (LCM)**
  - _What We Show:_ SCIM 2.0 provisioning (Users/Groups), session registration across all auth models, just-in-time account creation on first login, deprovisioning with immediate access removal across all connected apps
  - _Platform Capabilities:_ SCIM, just-in-time provisioning, deprovisioning, user lifecycle automation

- **CAPTCHA & Bot Protection**
  - _What We Show:_ Configurable CAPTCHA integration at sign-in widget level (hCaptcha, reCAPTCHA), rate limiting awareness, login attempt visibility
  - _Platform Capabilities:_ Bot detection, fraud prevention, sign-in policies

- **Single Logout & Session Control**
  - _What We Show:_ Front-channel (iframe) + back-channel (logout_token JWT) logout across all apps simultaneously, Okta IdP session termination, SLO event sequences
  - _Platform Capabilities:_ Global logout, token revocation, session lifecycle

- **CIBA (Backchannel Auth)**
  - _What We Show:_ Out-of-band authentication initiation for call center, kiosk, and IoT — push notification to user device, polling for completion
  - _Platform Capabilities:_ Decoupled authentication, channel flexibility

- **Fine-Grained Authorization (FGA)**
  - _What We Show:_ Relationship-based access control for resource-level permissions — document sharing, team access, role hierarchies
  - _Platform Capabilities:_ Okta FGA, contextual authorization

### Demo Tooling & Operational Efficiency

The Manage admin panel is purpose-built to let Sales and Training teams operate at the speed of conversation — reconfiguring the entire demo environment in real time without touching code, admin consoles, or deployment pipelines.

- **1-Click Brand & SIW Swap**
  - _What It Does:_ Instantly push a new Sign-In Widget layout (default/minimal) to the Okta org via the Brand API — the customer sees their login page transform live during the call
  - _Value:_ Eliminates prep time; pivot the login experience mid-demo to match the customer's aesthetic preferences or compliance posture

- **Instant Vertical & Theme Switching**
  - _What It Does:_ Change the entire application suite's visual identity (FinServe, Healthcare, SaaS, Consumer, Airlines, Retail, Loyalty, IoT) with a single dropdown — all apps immediately reflect the new branding, color palette, and use-case-specific content
  - _Value:_ One environment serves every industry conversation; no dedicated demo orgs per vertical

- **Per-App Use Case Assignment**
  - _What It Does:_ Reassign each app's business context independently (e.g., App1 = "Online Banking", App2 = "IT Service Desk", App3 = "Rate Sheet") — the UI, copy, and mock data update instantly
  - _Value:_ Tailor the narrative to the customer's exact multi-app landscape without rebuilding anything

- **Streamlined App Onboarding**
  - _What It Does:_ Add a new OIDC app in seconds — paste a Client ID, optionally a secret, and the app is live with auth, session isolation, and portal tile. Custom apps are unlimited and fully configurable from the same Manage UI
  - _Value:_ Demonstrate "add your 10th app" as a 30-second exercise, not a sprint-planning discussion

- **M2M Connection Testing & Validation**
  - _What It Does:_ One-click test of Machine-to-Machine token flows (client_secret_basic, private_key_jwt, DPoP) with instant pass/fail feedback, granted scopes display, and cURL replay
  - _Value:_ Prove API-level connectivity is working before pivoting to the feature it powers (ITP revocation, SCIM provisioning, brand management)

- **Live API Activity Observability**
  - _What It Does:_ Slide-up panel shows every Okta API call in real time — token acquisition (cached vs. fresh), HTTP method/URL, status codes, timing, and copyable cURL commands
  - _Value:_ Demystifies what's happening "under the hood" for technical buyers; provides proof-of-work for security-conscious audiences

- **Feature Flag Toggles**
  - _What It Does:_ Enable/disable advanced features (SLO, Universal Logout, SSF, DPoP, CIBA, FGA, SCIM, CAPTCHA, Step-Up) per-tenant from a single Security Features panel
  - _Value:_ Start simple (SSO-only story), progressively layer in advanced capabilities as the conversation deepens — never overwhelm, always have a "next thing to show"

- **Active Sessions & Revocation Console**
  - _What It Does:_ Real-time view of all active sessions across all apps, per-user revocation (single app or global), SLO event timeline showing the logout cascade
  - _Value:_ The money shot for ITP/Universal Logout — show session kill propagating across apps in under 3 seconds

- **Consistent Storyboard & Talk Track**
  - _What It Does:_ The platform enforces a consistent narrative arc regardless of vertical: Discovery → SSO across apps → show session state → trigger a threat → watch revocation cascade → prove recovery → layer in advanced features. Every vertical re-skins this arc with industry-appropriate language and mock data
  - _Value:_ New SEs ramp in hours not weeks; every demo follows a proven structure while feeling bespoke to the customer

- **Zero-Prep Multi-Org Support**
  - _What It Does:_ Any Okta org can be onboarded in < 5 minutes via org discovery — no Terraform, no manual config, no pre-provisioned demo orgs. Each org gets isolated data, sessions, and config
  - _Value:_ Run simultaneous demos for different customers on different orgs from the same deployment; no environment conflicts

- **Terraform & IaC Export**
  - _What It Does:_ Export the current Manage configuration as Terraform HCL — hand the customer a reproducible infrastructure-as-code artifact from what they just saw live
  - _Value:_ Bridges the gap between "impressive demo" and "how do I actually implement this" — accelerates POC/POV timelines

- **E2E Test Runner**
  - _What It Does:_ Playwright-based automated test execution from the Manage UI — validates that the configured apps authenticate correctly end-to-end
  - _Value:_ Confidence check before a live demo; catch misconfigurations before the customer sees them

- **AppSettingsPanel (Per-App Config Overlay)**
  - _What It Does:_ Every demo app displays a collapsible panel showing its live OIDC/SAML configuration — protocol, issuer, client ID, redirect URI, scopes, use case — visible to the audience without leaving the app
  - _Value:_ Technical buyers see exactly how each app is wired; reinforces that this is real Okta integration, not a mockup

- **Live API Activity & Observability**
  - _What It Does:_ Slide-up panel with full API journey — token acquisition (cached vs. fresh, scopes, expiry), HTTP calls (method, URL, status, timing), response summaries, and copyable cURL commands. JSONL structured logging for all operations
  - _Value:_ Demystifies the "magic" for developers and architects; provides reproducible proof (cURL) for security-conscious buyers; doubles as a learning resource for training sessions

---

## Target Users

| Persona | Use Case |
|---------|----------|
| Solution Engineers | Live customer demos showing multi-app identity architectures |
| Partners / SIs | Proof-of-concept builds for customer proposals |
| Okta Field Teams | Training on OIE features (SLO, DPoP, SCIM, SSF) |
| Professional Services / TAM | Guided, hands-on exploration during workshops, design sessions, and onboarding to validate architectures and implement best practices |

---

## Architecture Summary

- **Runtime**: Node.js 18+, TypeScript, Express 5 (server), React 18 + Vite (client)
- **Multi-tenancy**: All routes scoped under `/:org_id`; per-org JSON database with atomic writes
- **Styling**: Tailwind CSS v4 with runtime CSS custom property theming (app & Okta)
- **Auth SDKs**: `@okta/okta-auth-js`, `@okta/okta-react`, `jose` (JWT/DPoP), `passport-wsfed-saml2`
- **Optional Database**: MongoDB support as an alternate persistence layer for org and session data

---

## Capabilities

### Core Platform

| Capability | Description |
|-----------|-------------|
| Org Discovery | Probe `okta-organization`, auto-create per-org data store |
| Multi-Tenant Routing | `/:org_id/*` scoping, tenant middleware, per-org config isolation |
| Per-Org JSON Database | Atomic writes (writeFileSync + renameSync), no external DB dependency |
| Manage Admin Panel | Tabbed config UI for all app slots, M2M testing, experience controls |
| Auth Enforcement | Manage login with silent token renewal (prompt=none), Bearer validation |
| Per-App Session Isolation | Unique session cookies per sub-app, unique localStorage keys per PKCE app |

### Authentication Models (9 App Slots + Custom Apps)

| App | Protocol | Implementation |
|-----|----------|---------------|
| Portal | OIDC (server-side PKCE) | Express auth router + session cookie |
| App1 (Blue) | OIDC (client PKCE) | `@okta/okta-react` + `@okta/okta-auth-js` |
| App2 (Green) | OIDC (client PKCE) | `@okta/okta-auth-js` direct (no okta-react) |
| App3 (Orange) | OIDC (server-side auth-code) | Confidential client with client_secret |
| App4 (Red) | SAML 2.0 | passport-wsfed-saml2, full IdP/SP metadata |
| Profile | OIDC (client PKCE) | `@okta/okta-react` — user claims display + inline attribute editing |
| Settings | OIDC (client PKCE) | `@okta/okta-react` — authenticator management, password update |
| App Manager | OIDC (server-side) | Bearer token + silent renewal |
| Custom Apps | OIDC (client PKCE) | Dynamic registration, unlimited slots |

### Verticals & Theming

| Vertical | Theme | Per-App UI |
|----------|-------|-----------|
| FinServe / Banking | Dark blue + gold accent, BankingShell | Full (all apps) |
| Healthcare | Clinical white + teal | Full (all apps) |
| SaaS / B2B | Purple + slate, compliance focus | Full (all apps) |
| Consumer | Vibrant gradients, streaming UI | Full (all apps) |
| Airlines | Sky blue + travel branding | Full (all apps) |
| Retail | Warm commerce palette | Full (all apps) |
| Loyalty | Rewards gold + deep purple | Full (all apps) |
| IoT / Emerging Tech | Neon + dark developer UI | Full (all apps) |

**Use Cases** (11 total): banking, healthcare, saas-dashboard, consumer-video, iot-hub, helpdesk, training, legacy, airlines, retail, loyalty

### Security & Identity Features

| Feature | Description |
|---------|-------------|
| Single Logout — Front-Channel | Per-app iframe-based logout notifications from Okta |
| Single Logout — Back-Channel | Signed `logout_token` JWT receiver per-app |
| Universal Logout | Admin-triggered per-app/global revocation, client-side polling (3s), one-shot detect+clear+redirect |
| Okta IdP Session Revocation | M2M token → DELETE /api/v1/users/{id}/sessions with 3-step verification |
| M2M (client_credentials) | Token acquisition with scope-aware caching, private_key_jwt + client_secret_basic |
| DPoP (M2M Token Binding) | Ephemeral RSA key pair, DPoP proof JWT, nonce retry flow |
| DPoP (Resource Server) | Validate DPoP-bound access tokens on API endpoints, per-app toggle |
| Step-Up MFA | ACR/AMR-based step-up for sensitive transactions (transfer money, admin actions) |
| SCIM 2.0 Provisioning | Users/Groups endpoints, bulk operations, per-app enable toggle |
| Shared Signals Framework (SSF) | SET token signing, transmitter stream endpoint, push delivery, event types (session-revoked, credential-change) |
| CIBA | Out-of-band authentication initiation, polling/push receiver for call center & IoT scenarios |
| Fine-Grained Authorization (FGA) | Relationship-based access control, resource-level permissions |
| CAPTCHA Integration | Configurable bot protection at sign-in widget level (hCaptcha, reCAPTCHA) |
| Active Sessions Modal | Tabbed UI (sessions + SLO events), real-time polling, per-app/global revoke |
| Session Registration | All auth models register sessions (PKCE hook, server-side OIDC, SAML ACS) |

### Admin & Observability

| Feature | Description |
|---------|-------------|
| Per-App Configuration | Client ID, secret, scopes, redirect URIs, use case, auth server overrides |
| Experience Controls | showAppNav toggle, theme/vertical picker, per-app use case assignment |
| Brand Management | Okta Brand API discovery, SIW layout push (default/minimal HTML templates) |
| API Activity Panel | Slide-up drawer showing API journey (tokens, calls, cURL, timing) |
| Log Console | Global slide-up panel with live JWT decodes, cURL replays, session state across all apps |
| JSONL Logging | Per-org structured logs, log viewer page, source-filtered endpoints |
| App Profile Fetch | Pulls Okta app config + auth server metadata into local JSON |
| Custom Domain Verification | Probes .well-known/okta-organization on custom domains |
| Terraform Export | Generate Terraform HCL from Manage configuration for Okta org setup |
| E2E Test Runner | Playwright-based test execution from Manage UI |

### Developer Experience

| Feature | Description |
|---------|-------------|
| AppSettingsPanel | Collapsible OIDC/SAML config overlay on every demo app |
| Hot Reload | Vite HMR (client) + tsx watch (server) |
| TypeScript | Strict mode, shared types across client/server |
| Swagger/OpenAPI Docs | Auto-generated API documentation |
| API Backend (Resource Server) | Dedicated resource server with access token validation, DPoP proof checking, scope enforcement |

---

## Feature Flag System

All advanced features are toggleable per-tenant via boolean flags in `TenantRecord.features`:

```typescript
features: {
  slo: boolean;            // Single Logout (front + back-channel)
  universalLogout: boolean; // Global token revocation
  ssf: boolean;            // Shared Signals Framework
  dpop: boolean;           // Device Proof of Possession
  ciba: boolean;           // Client Initiated Backchannel Auth
  fga: boolean;            // Fine-Grained Authorization
  scim: boolean;           // SCIM 2.0 Provisioning
  captcha: boolean;        // CAPTCHA / bot protection
  stepUp: boolean;         // Step-up MFA for sensitive actions
}
```

Features are enabled/disabled from the Manage panel's Security Features section. Each flag controls visibility of related UI elements and activates corresponding server-side endpoints.

---

## Non-Functional Requirements

| Requirement | Implementation |
|-------------|---------------|
| **No external database** | Per-org atomic JSON files; zero infrastructure dependencies (mongo as optional) |
| **Instant setup** | Org discovery auto-provisions data store; no manual DB migration |
| **Portable** | Single `npm run dev` starts full stack; deployable to any Node.js host |
| **Multi-tenant isolation** | Separate data directories, session cookies, localStorage keys per org |
| **Transparent** | Every app shows its auth config (AppSettingsPanel); all API calls logged |
| **Demonstrable offline** | Mock UIs work without Okta connection; auth features require live org |

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Time to first demo | < 5 minutes (org discovery → configured apps) |
| Auth models demonstrated | 4 (client PKCE, server PKCE, server auth-code, SAML) |
| Verticals available | 8 themes with per-app UI variants |
| Core outcomes demonstrable | 13 (SSO, onboarding, recovery, MFA, API, AI, ITP, LCM, CAPTCHA, SLO, CIBA, FGA, observability) |
| Advanced features toggleable | 9 feature flags (SLO, Universal Logout, SSF, DPoP, CIBA, FGA, SCIM, CAPTCHA, Step-Up) |
| Zero external dependencies | No database, no Redis, no cloud services beyond Okta |
