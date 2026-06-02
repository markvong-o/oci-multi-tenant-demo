/**
 * Catalog of Sign-In Widget layout variations.
 *
 * Two delivery tracks live in the same catalog:
 *
 * 1. Hosted Sign-In Widget — the default Okta-hosted form skinned
 *    six ways. Lowest integration cost, fastest go-to-market,
 *    theme via CSS tokens.
 *
 * 2. auth-js SDK driven — three patterns where the customer
 *    renders their own UI and the @okta/okta-auth-js SDK handles
 *    the identity transactions. Used when brand premium or
 *    product integration prevents redirecting to a hosted page.
 *
 * Layouts are token-driven so a single layout themes automatically
 * across every vertical (FinServe, Healthcare, IoT, etc.) without
 * any per-vertical asset wiring.
 *
 * Operationally, this lets a presenter showcase both delivery
 * options against the same Okta tenant, with the same observability
 * panel, on a single screen.
 */

export type SiwLayoutId =
  | "default"
  | "minimal"
  | "split-hero"
  | "glass"
  | "fullscreen"
  | "branded"
  | "sdk-inline"
  | "sdk-stepped"
  | "sdk-passkey";

/** Delivery track for a layout. Used to group the gallery and surface the buyer story. */
export type SiwTrack = "hosted" | "sdk";

export interface SiwLayout {
  id: SiwLayoutId;
  label: string;
  /** Operator-facing description shown in the Manage gallery. */
  description: string;
  /** Short tagline for the launch button. */
  tagline: string;
  /** Whether the layout uses the hosted widget or the auth-js SDK. */
  track: SiwTrack;
}

export const SIW_LAYOUTS: SiwLayout[] = [
  {
    id: "default",
    label: "Default",
    description: "Centered card with full org chrome and branded footer.",
    tagline: "Centered card · brand chrome",
    track: "hosted",
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Edge-to-edge form, no chrome, distraction-free.",
    tagline: "Edge-to-edge · no chrome",
    track: "hosted",
  },
  {
    id: "split-hero",
    label: "Split hero",
    description:
      "Branded marketing panel on the left, sign-in form on the right.",
    tagline: "Marketing panel · 50/50",
    track: "hosted",
  },
  {
    id: "glass",
    label: "Glass",
    description:
      "Translucent card with backdrop blur over a vertical gradient.",
    tagline: "Frosted card · gradient backdrop",
    track: "hosted",
  },
  {
    id: "fullscreen",
    label: "Fullscreen hero",
    description:
      "Form floating over a full-bleed branded radial backdrop.",
    tagline: "Hero backdrop · floating form",
    track: "hosted",
  },
  {
    id: "branded",
    label: "Brand-forward",
    description:
      "Heavy brand chrome up top with a tagline and large logo mark.",
    tagline: "Big mark · tagline header",
    track: "hosted",
  },
  {
    id: "sdk-inline",
    label: "SDK · embedded inline",
    description:
      "Customer renders the form inside their product surface. auth-js handles the transaction. No redirect, pixel-perfect brand.",
    tagline: "Embedded form · auth-js SDK",
    track: "sdk",
  },
  {
    id: "sdk-stepped",
    label: "SDK · progressive flow",
    description:
      "Username, password, and verification on dedicated steps. Demonstrates the IDX state machine driving a marketing-led onboarding arc.",
    tagline: "Stepped flow · IDX state machine",
    track: "sdk",
  },
  {
    id: "sdk-passkey",
    label: "SDK · passkey-led",
    description:
      "Passkey-first sign-in with email magic link as the fallback. WebAuthn ceremony driven by the SDK, no password field.",
    tagline: "Passwordless · passkey + magic link",
    track: "sdk",
  },
];

export const HOSTED_LAYOUTS = SIW_LAYOUTS.filter((l) => l.track === "hosted");
export const SDK_LAYOUTS = SIW_LAYOUTS.filter((l) => l.track === "sdk");

export function getSiwLayout(id: SiwLayoutId | string): SiwLayout {
  return SIW_LAYOUTS.find((l) => l.id === id) ?? SIW_LAYOUTS[0];
}
