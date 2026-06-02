/**
 * Vertical themes shipped with the Okta Universal App.
 *
 * Each entry maps to a `[data-vertical]` selector defined in
 * `app/globals.css`. Switching the value on <html> re-skins the
 * entire application via CSS custom properties, no rebuild required.
 *
 * Verticals are intentionally industry-specific so demos can drop
 * into a customer conversation and "look like them" within seconds.
 */

export type VerticalId =
  | "finserve"
  | "healthcare"
  | "saas"
  | "consumer"
  | "airlines"
  | "retail"
  | "loyalty"
  | "iot";

export interface Vertical {
  id: VerticalId;
  name: string;
  tagline: string;
  shellName: string;
  swatch: { surface: string; accent: string; fg: string };
}

export const VERTICALS: Vertical[] = [
  {
    id: "finserve",
    name: "FinServe / Banking",
    tagline: "Okta neutral + Navy. Banking, wealth, capital markets.",
    shellName: "BankingShell",
    swatch: { surface: "#fbfbfa", accent: "#00033e", fg: "#00033e" },
  },
  {
    id: "healthcare",
    name: "Healthcare",
    tagline: "Clinical neutral + Blue 300. Payer, provider, member portals.",
    shellName: "ClinicalShell",
    swatch: { surface: "#fbfbfa", accent: "#0131ff", fg: "#00033e" },
  },
  {
    id: "saas",
    name: "SaaS / B2B",
    tagline: "Neutral + Purple 300. Compliance-first SaaS console.",
    shellName: "ConsoleShell",
    swatch: { surface: "#fbfbfa", accent: "#9921fe", fg: "#000000" },
  },
  {
    id: "consumer",
    name: "Consumer",
    tagline: "Neutral + Orange 300. Streaming, social, lifestyle.",
    shellName: "StreamingShell",
    swatch: { surface: "#fbfbfa", accent: "#ff6217", fg: "#000000" },
  },
  {
    id: "airlines",
    name: "Airlines",
    tagline: "Neutral + Blue 400. Booking, loyalty, kiosk.",
    shellName: "TravelShell",
    swatch: { surface: "#fbfbfa", accent: "#001fa5", fg: "#00033e" },
  },
  {
    id: "retail",
    name: "Retail",
    tagline: "Neutral + Orange 200. Storefront and merchant tools.",
    shellName: "CommerceShell",
    swatch: { surface: "#fbfbfa", accent: "#ff9665", fg: "#000000" },
  },
  {
    id: "loyalty",
    name: "Loyalty",
    tagline: "Neutral + Purple 200. Rewards and member experiences.",
    shellName: "RewardsShell",
    swatch: { surface: "#fbfbfa", accent: "#bc6dff", fg: "#00033e" },
  },
  {
    id: "iot",
    name: "IoT / Emerging Tech",
    tagline: "Neutral + Blue 200. Developer-leaning device telemetry.",
    shellName: "DeveloperShell",
    swatch: { surface: "#fbfbfa", accent: "#7398ff", fg: "#00033e" },
  },
];

export const DEFAULT_VERTICAL: VerticalId = "finserve";

export function getVertical(id: VerticalId | string): Vertical {
  return VERTICALS.find((v) => v.id === id) ?? VERTICALS[0];
}
