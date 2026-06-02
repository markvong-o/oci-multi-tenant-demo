"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Badge — replaces the legacy `.chip` utility class.
 *
 * The default variant matches existing chip semantics; `accent`
 * promotes to the vertical accent color for status moments
 * (active integration, selected layout, etc.).
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[var(--vertical-border)] text-[var(--vertical-muted)]",
        accent:
          "border-[var(--vertical-accent)] text-[var(--vertical-accent)] bg-[color-mix(in_oklab,var(--vertical-accent)_14%,transparent)]",
        outline:
          "border-[var(--vertical-border)] text-[var(--vertical-fg)]",
        success:
          "border-emerald-500/40 text-emerald-400 bg-emerald-500/10",
        warning:
          "border-amber-500/40 text-amber-400 bg-amber-500/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
