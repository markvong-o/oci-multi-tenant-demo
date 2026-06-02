"use client";

import { USE_CASES, type UseCaseId } from "@/lib/use-cases";
import { useTenant } from "../TenantProvider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

/**
 * Apps tab — single-app configuration.
 *
 * Surfaces the live OIDC config for each protocol variant the
 * operator can toggle. Use case is editable here; theming
 * (vertical + brand) lives on the Experience tab and as a
 * floating control on the app surface itself.
 */
export function AppsTab() {
  const { tenant, setUseCase, setActiveVariant } = useTenant();
  const app = tenant.app;

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium">{app.name}</h3>
          <Badge>single demo app · {app.variants.length} integrations</Badge>
        </div>
        <p
          className="text-xs mb-4"
          style={{ color: "var(--vertical-muted)" }}
        >
          One demo surface, three Okta integration patterns. Toggle the
          active variant and watch the AppSettingsPanel re-render with
          the live OIDC config for that pattern.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          {app.variants.map((v, i) => {
            const active = i === app.activeVariant;
            return (
              <Card
                key={v.id}
                variant="surface-strong"
                className="p-4 text-left transition cursor-pointer hover:border-[var(--vertical-accent)]"
                style={{
                  borderColor: active
                    ? "var(--vertical-accent)"
                    : "var(--vertical-border)",
                }}
                onClick={() => setActiveVariant(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveVariant(i);
                  }
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{v.label}</span>
                  {active && <Badge variant="accent">Active</Badge>}
                </div>
                <p
                  className="text-[11px]"
                  style={{ color: "var(--vertical-muted)" }}
                >
                  {v.protocol}
                </p>
                <p
                  className="text-[11px] mt-2 font-mono break-all"
                  style={{ color: "var(--vertical-muted)" }}
                >
                  {v.clientId}
                </p>
              </Card>
            );
          })}
        </div>

        <Separator className="mb-4" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium mb-2">Active variant config</h4>
            <ConfigField
              label="Implementation"
              value={app.variants[app.activeVariant].implementation}
            />
            <ConfigField
              label="Client ID"
              value={app.variants[app.activeVariant].clientId}
            />
            {app.variants[app.activeVariant].clientSecret && (
              <ConfigField
                label="Client secret"
                value={app.variants[app.activeVariant].clientSecret!}
              />
            )}
            <ConfigField
              label="Redirect URI"
              value={app.variants[app.activeVariant].redirectUri}
            />
            <ConfigField
              label="Scopes"
              value={app.variants[app.activeVariant].scopes.join(" ")}
            />
          </div>

          <div>
            <h4 className="text-sm font-medium mb-2">Use case</h4>
            <p
              className="text-xs mb-3"
              style={{ color: "var(--vertical-muted)" }}
            >
              Drives the body content rendered on the app surface.
            </p>
            <Label>Use case</Label>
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
          </div>
        </div>
      </Card>
    </div>
  );
}

function ConfigField({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-xs flex items-start justify-between gap-3 py-1">
      <span style={{ color: "var(--vertical-muted)" }}>{label}</span>
      <span className="font-mono break-all text-right">{value}</span>
    </div>
  );
}
