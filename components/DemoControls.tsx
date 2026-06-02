"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTenant } from "./TenantProvider";
import { USE_CASES, type UseCaseId } from "@/lib/use-cases";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Floating control overlay pinned to the app surface.
 *
 * Use case is the single dial — picking one repaints the app and
 * its hosted Sign-In Widget for the matching vertical and brand.
 * The variant pills swap the active Okta integration without
 * changing how the page looks.
 */
export function DemoControls() {
  const { tenant, setUseCase, setActiveVariant } = useTenant();
  const app = tenant.app;
  const variant = app.variants[app.activeVariant];
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed z-30 right-5 bottom-5">
      {open ? (
        <section
          className="surface-strong w-[320px] max-w-[calc(100vw-2.5rem)] p-4"
          style={{
            border: "1px solid var(--vertical-border)",
            boxShadow:
              "0 18px 40px -12px color-mix(in oklab, black 55%, transparent)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: "var(--vertical-accent)" }}
              />
              <span className="text-sm font-medium">Demo controls</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Hide
            </Button>
          </div>

          <Label className="mt-2">Auth integration</Label>
          <div className="grid grid-cols-3 gap-1 mb-3">
            {app.variants.map((v, i) => {
              const active = i === app.activeVariant;
              return (
                <Button
                  key={v.id}
                  variant={active ? "outline" : "ghost"}
                  size="sm"
                  onClick={() => setActiveVariant(i)}
                  className="text-[11px] px-2 h-auto py-2"
                >
                  {v.label}
                </Button>
              );
            })}
          </div>

          <Label className="mt-2">Use case</Label>
          <Select
            value={app.useCase}
            onValueChange={(v) => setUseCase(v as UseCaseId)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {USE_CASES.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <p
            className="text-[10px] mt-2"
            style={{ color: "var(--vertical-muted)" }}
          >
            Variant · {variant.label} · {variant.protocol}
          </p>
        </section>
      ) : (
        <Button
          variant="subtle"
          onClick={() => setOpen(true)}
          className="rounded-full px-3.5 py-2 h-auto"
          style={{
            boxShadow:
              "0 12px 30px -10px color-mix(in oklab, black 55%, transparent)",
          }}
        >
          <span
            aria-hidden
            className="size-2 rounded-full"
            style={{ background: "var(--vertical-accent)" }}
          />
          <span className="text-xs font-medium">Demo controls</span>
          <ChevronDown className="size-3 opacity-60" />
        </Button>
      )}
    </div>
  );
}
