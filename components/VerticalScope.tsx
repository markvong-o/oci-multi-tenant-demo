import type { CSSProperties } from "react";
import type { VerticalId } from "@/lib/verticals";

/**
 * Wraps its children in a `data-vertical` attribute so descendant
 * elements resolve the matching CSS custom properties from
 * `globals.css`. Use this anywhere a *region* should adopt a
 * specific vertical theme without disturbing the surrounding chrome.
 */
export function VerticalScope({
  vertical,
  fillBackground = true,
  className,
  style,
  children,
}: {
  vertical: VerticalId;
  /** Apply var(--vertical-bg) to the wrapper itself. Default true. */
  fillBackground?: boolean;
  className?: string;
  style?: CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      data-vertical={vertical}
      className={className}
      style={{
        backgroundColor: fillBackground ? "var(--vertical-bg)" : undefined,
        color: fillBackground ? "var(--vertical-fg)" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
