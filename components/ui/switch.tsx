"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

/**
 * Switch — Radix-backed toggle for feature flags in Manage panel.
 *
 * The active track pulls from `var(--vertical-accent)` so toggling
 * a feature flag in FinServe reads navy-on-gold, while Healthcare
 * reads white-on-teal — same control, different presentation.
 */
const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors",
      "border-[var(--vertical-border)]",
      "focus-visible:outline-none",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "data-[state=checked]:bg-[var(--vertical-accent)] data-[state=unchecked]:bg-[var(--vertical-surface-strong)]",
      "data-[state=checked]:border-[var(--vertical-accent)]",
      className,
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block size-4 rounded-full shadow-lg ring-0 transition-transform",
        "bg-[var(--vertical-bg)]",
        "data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0.5",
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = SwitchPrimitive.Root.displayName;

export { Switch };
