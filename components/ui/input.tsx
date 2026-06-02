"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input — themed via vertical tokens.
 *
 * The mono font hint matches existing fields in the SIW so swapping
 * over preserves the "developer-feel" register the demo leans on.
 */
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex w-full px-3 py-2 text-sm font-mono outline-none transition-colors",
          "bg-[var(--vertical-surface-strong)] text-[var(--vertical-fg)]",
          "border border-[var(--vertical-border)] rounded-[var(--radius-okta-sm)]",
          "placeholder:text-[var(--vertical-muted)]",
          "focus-visible:border-[var(--vertical-accent)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
