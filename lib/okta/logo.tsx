import "server-only";
import { ImageResponse } from "next/og";

/**
 * Renders the selected brand's mark (the same glyph-on-accent treatment the
 * app uses) to a PNG so it can be uploaded as the Okta theme logo. The demo
 * brands have no image files — only a letter mark, a shape, and an accent —
 * so the hosted-widget logo is generated to match the in-app identity for
 * whatever use case the operator has chosen.
 */
export interface BrandLogoInput {
  mark: string;
  accent: string;
  accentFg: string;
  shape: "circle" | "square" | "rounded";
}

export async function renderBrandLogoPng(input: BrandLogoInput): Promise<ArrayBuffer> {
  const radius = input.shape === "circle" ? 9999 : input.shape === "square" ? 0 : 56;
  const fontSize = input.mark.length >= 3 ? 84 : input.mark.length === 2 ? 110 : 140;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 220,
            height: 220,
            background: input.accent,
            color: input.accentFg,
            borderRadius: radius,
            fontSize,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          {input.mark}
        </div>
      </div>
    ),
    { width: 256, height: 256 },
  );

  return image.arrayBuffer();
}
