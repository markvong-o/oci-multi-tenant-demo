import "server-only";
import { ImageResponse } from "next/og";

/**
 * Renders a stylish abstract sign-in background to a PNG so it can be
 * uploaded to the Okta theme's background-image slot. We generate the
 * imagery procedurally from the active vertical's accent rather than
 * shipping stock photos: the backdrop always tracks whatever brand /
 * vertical the operator has pushed, and the asset lives on the Okta CDN
 * so it satisfies the hosted page's Content Security Policy (an arbitrary
 * external image URL would be blocked).
 *
 * The composition is a dark, saturated gradient field overlaid with soft
 * radial color blobs and a couple of faint geometric rings — rich enough
 * to read as a designed background behind a clean white widget card.
 */
export interface SiwBackgroundInput {
  accent: string;
  bg: string;
}

const DARK = "#05060f";

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHex(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("");
}

/** Linear blend of two hex colors. t=0 → a, t=1 → b. */
function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return toHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

/** rgba string from a hex + alpha, for soft transparent gradient stops. */
function rgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export async function renderSiwBackgroundPng(input: SiwBackgroundInput): Promise<ArrayBuffer> {
  const { accent } = input;
  const deep = mix(accent, DARK, 0.7);
  const mid = mix(accent, DARK, 0.42);
  const lift = mix(accent, "#ffffff", 0.22);

  const layer = (background: string, opacity = 1): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background,
    opacity,
  });

  const image = new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          background: `linear-gradient(135deg, ${deep} 0%, ${mid} 60%, ${mix(accent, DARK, 0.55)} 100%)`,
        }}
      >
        <div style={layer(`radial-gradient(60% 60% at 28% 24%, ${rgba(lift, 0.55)} 0%, transparent 60%)`)} />
        <div style={layer(`radial-gradient(55% 55% at 82% 72%, ${rgba(accent, 0.5)} 0%, transparent 58%)`)} />
        <div style={layer(`radial-gradient(45% 45% at 65% 18%, ${rgba(mix(accent, "#ffffff", 0.4), 0.35)} 0%, transparent 55%)`)} />
        <div style={layer(`radial-gradient(70% 70% at 12% 92%, ${rgba(deep, 0.6)} 0%, transparent 60%)`)} />
        <div
          style={{
            position: "absolute",
            top: -260,
            right: -180,
            width: 760,
            height: 760,
            borderRadius: 9999,
            border: `1px solid ${rgba("#ffffff", 0.12)}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -320,
            left: -120,
            width: 640,
            height: 640,
            borderRadius: 9999,
            border: `1px solid ${rgba("#ffffff", 0.08)}`,
          }}
        />
        <div style={layer(`linear-gradient(180deg, transparent 55%, ${rgba(DARK, 0.35)} 100%)`)} />
      </div>
    ),
    { width: 1600, height: 1000 },
  );

  return image.arrayBuffer();
}
