"use client";

import { AppSettingsPanel } from "./AppSettingsPanel";
import { DemoControls } from "./DemoControls";
import { useTenant } from "./TenantProvider";
import { UseCaseContent } from "./use-case-content";
import { VerticalScope } from "./VerticalScope";
import { getBrand } from "@/lib/brands";
import { getUseCase } from "@/lib/use-cases";
import { getVertical } from "@/lib/verticals";
import { Badge } from "@/components/ui/badge";

/**
 * Shell for the single demo app.
 *
 * Wraps the entire app surface (body content, settings panel,
 * background) in a VerticalScope so the visible product feels
 * fully branded for the active vertical. The floating
 * DemoControls overlay lets an operator swap vertical, brand,
 * use case, and active protocol variant live during a demo.
 */
export function DemoAppShell() {
  const { tenant } = useTenant();
  const app = tenant.app;
  const variant = app.variants[app.activeVariant];
  const vertical = getVertical(app.vertical);
  const brand = getBrand(app.brandId);
  const useCase = getUseCase(app.useCase);

  return (
    <VerticalScope
      vertical={app.vertical}
      className="min-h-[calc(100vh-3.5rem)]"
    >
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <Badge variant="accent">{variant.label}</Badge>
          <Badge>{brand.name}</Badge>
          <Badge>{vertical.name}</Badge>
          <Badge>{variant.protocol}</Badge>
          <Badge>{useCase.label}</Badge>
        </div>

        <div className="flex flex-col-reverse md:flex-row gap-6 items-start">
          <section className="flex-1 min-w-0">
            <header className="mb-6">
              <h1
                className="text-3xl md:text-4xl font-medium tracking-tight mb-1"
                style={{ letterSpacing: "-0.02em" }}
              >
                {brand.name} · {useCase.label}
              </h1>
              <p style={{ color: "var(--vertical-muted)" }}>
                {variant.implementation} · authenticated via {variant.protocol}.
              </p>
            </header>
            <UseCaseContent useCase={app.useCase} />
          </section>
          <AppSettingsPanel />
        </div>
      </div>
      <DemoControls />
    </VerticalScope>
  );
}
