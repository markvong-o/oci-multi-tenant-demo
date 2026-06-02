import type { VerticalId } from "./verticals";

/**
 * Brand catalog.
 *
 * A brand is the customer's *identity* — name, logo mark, and an
 * optional accent override. Brand and vertical are orthogonal:
 * the operator pairs any brand with any vertical, so the demo can
 * show "Atlas Bank in FinServe colors" or "Atlas Bank styled like
 * a developer platform" depending on the conversation.
 *
 * In a real Okta deployment these map 1:1 with Brand API records;
 * `defaultVertical` is purely a hint for sensible auto-pairing
 * when assigning brands in the Manage panel.
 */

export interface Brand {
  id: string;
  name: string;
  /** Initials or short glyph rendered inside the brand mark. */
  mark: string;
  /** Indicates the natural pairing; UI only — not enforced. */
  defaultVertical: VerticalId;
  /** Optional accent override; if absent the vertical's accent wins. */
  accent?: string;
  /** Optional shape override for the brand mark. */
  shape?: "circle" | "square" | "rounded";
}

export const BRANDS: Brand[] = [
  // FinServe
  {
    id: "atlas-bank",
    name: "Atlas Bank",
    mark: "A",
    defaultVertical: "finserve",
    shape: "circle",
  },
  {
    id: "harbor-mutual",
    name: "Harbor Mutual",
    mark: "HM",
    defaultVertical: "finserve",
    shape: "rounded",
  },
  {
    id: "bay-capital",
    name: "Bay Capital",
    mark: "BC",
    defaultVertical: "finserve",
    shape: "circle",
  },

  // Healthcare
  {
    id: "cedarwell",
    name: "Cedarwell Health",
    mark: "C+",
    defaultVertical: "healthcare",
    shape: "rounded",
  },
  {
    id: "veridia",
    name: "Veridia Care",
    mark: "V",
    defaultVertical: "healthcare",
    shape: "circle",
  },
  {
    id: "everwell",
    name: "EverWell",
    mark: "E",
    defaultVertical: "healthcare",
    shape: "rounded",
  },

  // SaaS
  {
    id: "northwind",
    name: "Northwind Cloud",
    mark: "N",
    defaultVertical: "saas",
    shape: "rounded",
  },
  {
    id: "stratos",
    name: "Stratos",
    mark: "S",
    defaultVertical: "saas",
    shape: "circle",
  },

  // Consumer
  {
    id: "lumen",
    name: "Lumen Studio",
    mark: "L",
    defaultVertical: "consumer",
    shape: "circle",
  },
  {
    id: "kindred",
    name: "Kindred",
    mark: "K",
    defaultVertical: "consumer",
    shape: "circle",
  },

  // Airlines
  {
    id: "skyline",
    name: "Skyline Air",
    mark: "S",
    defaultVertical: "airlines",
    shape: "rounded",
  },

  // Retail
  {
    id: "maple-oak",
    name: "Maple & Oak",
    mark: "M&O",
    defaultVertical: "retail",
    shape: "rounded",
  },
  {
    id: "trove",
    name: "Trove",
    mark: "T",
    defaultVertical: "retail",
    shape: "circle",
  },

  // Loyalty
  {
    id: "clubverve",
    name: "ClubVerve",
    mark: "CV",
    defaultVertical: "loyalty",
    shape: "rounded",
  },

  // IoT / Emerging Tech
  {
    id: "fieldnet",
    name: "Fieldnet",
    mark: "F",
    defaultVertical: "iot",
    shape: "square",
  },
  {
    id: "halcyon",
    name: "Halcyon Labs",
    mark: "H",
    defaultVertical: "iot",
    shape: "square",
  },
];

export function getBrand(id: string): Brand {
  return BRANDS.find((b) => b.id === id) ?? BRANDS[0];
}

export function brandsForVertical(verticalId: VerticalId): Brand[] {
  return BRANDS.filter((b) => b.defaultVertical === verticalId);
}
