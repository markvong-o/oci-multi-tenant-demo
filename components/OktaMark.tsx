/**
 * Compact Okta wordmark used in chrome and headers.
 *
 * The official lockup is owned by Okta brand; this is a typographic
 * placeholder rendered with the same Aeonik weight and tracking.
 */
export function OktaMark({
  size = 22,
  tone = "default",
}: {
  size?: number;
  tone?: "default" | "muted";
}) {
  const color =
    tone === "muted" ? "var(--vertical-muted)" : "var(--vertical-fg)";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        color,
        fontFamily: "var(--font-sans)",
        fontWeight: 700,
        letterSpacing: "-0.02em",
        fontSize: size,
        lineHeight: 1,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r="14"
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
        />
        <circle cx="16" cy="16" r="5.5" fill="currentColor" />
      </svg>
      <span>okta</span>
    </span>
  );
}
