import type { VerticalId } from "./verticals";

/**
 * Use cases — the per-app business context that drives copy,
 * mock data, and UI patterns. Each use case carries the
 * default vertical theme and default brand identity it pairs
 * naturally with, so picking a use case is the single dial an
 * operator turns to fully re-skin the demo. Brand and vertical
 * remain swappable in code if a follow-up needs to override.
 */

export type UseCaseId =
  | "banking"
  | "healthcare"
  | "saas-dashboard"
  | "consumer-video"
  | "iot-hub"
  | "helpdesk"
  | "training"
  | "legacy"
  | "airlines"
  | "retail"
  | "loyalty";

export interface UseCase {
  id: UseCaseId;
  label: string;
  shortLabel: string;
  description: string;
  /** Sample feature surfaces this use case showcases */
  surfaces: string[];
  /** Vertical theme tokens applied when this use case is selected. */
  defaultVertical: VerticalId;
  /** Brand identity (logo mark + name) applied when this use case is selected. */
  defaultBrandId: string;
}

export const USE_CASES: UseCase[] = [
  {
    id: "banking",
    label: "Online Banking",
    shortLabel: "Banking",
    description:
      "Account dashboards, transfers (step-up MFA), bill pay, statements.",
    surfaces: ["Step-up MFA", "Transaction history", "Linked accounts"],
    defaultVertical: "finserve",
    defaultBrandId: "atlas-bank",
  },
  {
    id: "healthcare",
    label: "Member / Patient Portal",
    shortLabel: "Healthcare",
    description:
      "Care team, claims, appointments, secure messaging — HIPAA-aware UX.",
    surfaces: ["Claims", "Care team", "Secure messaging"],
    defaultVertical: "healthcare",
    defaultBrandId: "cedarwell",
  },
  {
    id: "saas-dashboard",
    label: "SaaS Dashboard",
    shortLabel: "SaaS",
    description:
      "Multi-workspace console with audit log, billing, role-based admin.",
    surfaces: ["Workspace switch", "Audit log", "Billing"],
    defaultVertical: "saas",
    defaultBrandId: "northwind",
  },
  {
    id: "consumer-video",
    label: "Streaming",
    shortLabel: "Consumer",
    description:
      "Profile-per-viewer streaming UI; device pairing via CIBA flows.",
    surfaces: ["Profiles", "Device pairing", "Continue watching"],
    defaultVertical: "consumer",
    defaultBrandId: "lumen",
  },
  {
    id: "iot-hub",
    label: "IoT Hub",
    shortLabel: "IoT",
    description: "Device telemetry, M2M token issuance, fine-grained scopes.",
    surfaces: ["Device fleet", "M2M tokens", "Telemetry"],
    defaultVertical: "iot",
    defaultBrandId: "fieldnet",
  },
  {
    id: "helpdesk",
    label: "IT Service Desk",
    shortLabel: "Helpdesk",
    description: "Ticket queue, internal knowledge base, agent step-up.",
    surfaces: ["Ticket queue", "KB articles", "Agent tools"],
    defaultVertical: "saas",
    defaultBrandId: "stratos",
  },
  {
    id: "training",
    label: "Learning Platform",
    shortLabel: "Training",
    description:
      "Course catalog and progressive enrollment; SCIM-provisioned cohorts.",
    surfaces: ["Catalog", "Progress", "Cohort sync"],
    defaultVertical: "saas",
    defaultBrandId: "northwind",
  },
  {
    id: "legacy",
    label: "Legacy Web App",
    shortLabel: "Legacy",
    description:
      "Server-rendered SAML-protected app — proves Okta wraps modern + legacy.",
    surfaces: ["SAML SSO", "Page-level perms"],
    defaultVertical: "saas",
    defaultBrandId: "stratos",
  },
  {
    id: "airlines",
    label: "Airline Booking",
    shortLabel: "Airlines",
    description: "Flight booking, status, manage trip, loyalty membership.",
    surfaces: ["Booking", "Loyalty tier", "Trip status"],
    defaultVertical: "airlines",
    defaultBrandId: "skyline",
  },
  {
    id: "retail",
    label: "Storefront",
    shortLabel: "Retail",
    description: "Catalog, cart, checkout, post-purchase account experience.",
    surfaces: ["Catalog", "Cart", "Order history"],
    defaultVertical: "retail",
    defaultBrandId: "maple-oak",
  },
  {
    id: "loyalty",
    label: "Rewards",
    shortLabel: "Loyalty",
    description: "Points balance, tiers, partner offers, redemption flows.",
    surfaces: ["Points", "Tiers", "Redemptions"],
    defaultVertical: "loyalty",
    defaultBrandId: "clubverve",
  },
];

export function getUseCase(id: UseCaseId | string): UseCase {
  return USE_CASES.find((u) => u.id === id) ?? USE_CASES[0];
}
