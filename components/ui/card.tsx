"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Card primitives mapped to the existing surface utility classes.
 *
 * Variants: `surface` (subtler) and `surface-strong` (denser fill).
 * Both stay inside the active vertical scope.
 */

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "surface-strong";
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "surface", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "border rounded-[var(--radius-okta)]",
        variant === "surface-strong"
          ? "bg-[var(--vertical-surface-strong)]"
          : "bg-[var(--vertical-surface)]",
        "border-[var(--vertical-border)]",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1 p-5 pb-3", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("font-medium tracking-tight", className)}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-xs", className)}
    style={{ color: "var(--vertical-muted)" }}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-5 pt-0", className)}
    {...props}
  />
));
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
