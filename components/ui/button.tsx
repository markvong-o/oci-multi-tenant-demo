"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button — shadcn-style primitive bound to vertical tokens.
 *
 * Variants intentionally mirror the legacy `.btn-accent` / `.btn-ghost`
 * utility classes so swap-ins are mechanical. The accent variant pulls
 * directly from `var(--vertical-accent)` so a single Button re-skins
 * across all 8 verticals without any per-vertical wiring.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        accent:
          "bg-[var(--vertical-accent)] text-[var(--vertical-accent-fg)] hover:opacity-90 hover:-translate-y-px",
        ghost:
          "border border-[var(--vertical-border)] text-[var(--vertical-fg)] bg-transparent hover:bg-[var(--vertical-surface)]",
        outline:
          "border border-[var(--vertical-accent)] text-[var(--vertical-accent)] bg-transparent hover:bg-[color-mix(in_oklab,var(--vertical-accent)_12%,transparent)]",
        subtle:
          "bg-[var(--vertical-surface-strong)] text-[var(--vertical-fg)] border border-[var(--vertical-border)] hover:bg-[var(--vertical-surface)]",
        link:
          "text-[var(--vertical-accent)] underline underline-offset-4 hover:opacity-80 px-0",
      },
      size: {
        sm: "h-7 px-2.5 text-xs rounded-[var(--radius-okta-sm)] [&_svg]:size-3",
        default:
          "h-9 px-4 text-sm rounded-[var(--radius-okta-sm)] [&_svg]:size-4",
        lg: "h-11 px-6 text-base rounded-[var(--radius-okta)] [&_svg]:size-5",
        icon: "h-8 w-8 rounded-[var(--radius-okta-sm)] [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "accent",
      size: "default",
    },
  },
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
