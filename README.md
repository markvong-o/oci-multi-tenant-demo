# Okta Universal App — Next.js scaffold

Single-app, multi-tenant demonstration platform built from `universal-demo-app-PRD.md`.
Next.js 15 App Router, React 19, Tailwind CSS v4 (CSS-first config).

## What's in the box

- **Multi-tenant routing** under `/[org_id]/*` with an in-memory tenant store (`lib/mock-tenant.ts`) that mirrors the per-org JSON layout the PRD describes.
- **One demo app** per tenant, with three swappable Okta integration variants (Client PKCE, direct `okta-auth-js`, server-side auth code). The active variant flips the AppSettingsPanel and the SIW protocol label without leaving the page.
- **Orthogonal theming**: the app independently picks a *vertical* (8 theme token sets), a *brand* (16-entry catalog of customer identities), and a *use case* (11 business contexts). Any brand can pair with any vertical.
- **Floating DemoControls overlay** pinned to the app surface. Operators swap vertical, brand, use case, and active protocol variant in real time without leaving the demo.
- **Neutral org chrome** in Okta navy/blue at `:root`. The app surface and its hosted SIW region adopt the active vertical via `data-vertical` scoped wrappers, so theme changes never bleed into the tenant header or Manage panel.
- **Hosted SIW simulation** at `/[org_id]/signin` rendering the app's brand mark + vertical theme, mirroring the real `/authorize → /login → /callback` arc.
- **Manage admin panel** (`/[org_id]/manage`) with five tabs: Apps (variant + use case + auth config), Experience (vertical, brand, use case, SIW layout), Security features (9 toggles), M2M test (basic + private_key_jwt + DPoP), Active sessions (per-row + Universal Logout cascade).
- **Live API Activity panel** anchored bottom-right on every per-org route.
- **AppSettingsPanel** overlay surfacing the live OIDC config for whichever variant is active.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and discover an org (try `acme`).

## Wire it to a real Okta org (next steps)

The scaffold mocks all auth flows so you can see the demo without credentials. To wire it to a live org:

1. Replace `lib/mock-tenant.ts` with an fs-backed store using `writeFileSync` + `renameSync` for atomic writes (PRD §3).
2. Add `@okta/okta-auth-js` and `@okta/okta-react` to power the Client PKCE and `okta-auth-js` variants; gate the server auth-code variant behind a route handler that performs the server-side exchange.
3. Implement the Brand API push from the Experience tab when SIW layout changes.
4. Add the resource server in `app/api/*` with access token validation, audience/scope enforcement, and DPoP proof checking.

## File map

```
app/
  page.tsx                  # Org Discovery
  [org_id]/
    layout.tsx              # Tenant context + chrome + ApiActivityPanel
    page.tsx                # The demo app (AuthGate + DemoAppShell)
    manage/page.tsx         # Admin panel
    signin/page.tsx         # Simulated hosted SIW landing
components/
  TenantProvider.tsx        # Client-side tenant context (single-app mutators)
  TenantHeader.tsx          # Neutral Okta chrome (App / Manage)
  VerticalScope.tsx         # Wraps a region in data-vertical so descendants pick up the theme tokens
  AuthGate.tsx              # "Continue with Okta" splash, themed to the app
  HostedSiw.tsx             # Simulated SIW, reads tenant.app vertical + brand
  DemoAppShell.tsx          # App surface + active-variant content + DemoControls
  DemoControls.tsx          # Floating vertical/brand/use-case/variant overlay
  AppSettingsPanel.tsx      # Live OIDC config for the active variant
  ApiActivityPanel.tsx      # Slide-up observability drawer
  use-case-content/         # Use-case content modules
  manage/                   # 5 tabs of the Manage panel
lib/
  verticals.ts              # 8 vertical theme entries
  brands.ts                 # 16-brand catalog (id, name, mark, default vertical, shape)
  use-cases.ts              # 11 use cases
  types.ts                  # Domain types (TenantRecord, AppConfig, ProtocolVariant)
  mock-tenant.ts            # In-memory tenant store + mock observability
```
