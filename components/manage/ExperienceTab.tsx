"use client";

import { useState } from "react";
import Link from "next/link";
import { getBrand } from "@/lib/brands";
import {
  HOSTED_LAYOUTS,
  SDK_LAYOUTS,
  SIW_LAYOUTS,
  getSiwLayout,
  type SiwLayout,
  type SiwLayoutId,
} from "@/lib/siw-layouts";
import { USE_CASES, getUseCase, type UseCaseId } from "@/lib/use-cases";
import { getVertical } from "@/lib/verticals";
import type { TenantRecord } from "@/lib/types";
import { useTenant } from "../TenantProvider";
import { VerticalScope } from "../VerticalScope";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Experience tab — single dial.
 *
 * Use case is the only knob the operator turns. Vertical and
 * brand follow from the use case definition (`lib/use-cases.ts`),
 * so a presenter never has to pair them by hand. The current
 * vertical + brand show as a read-only preview so the audience
 * sees what the chosen use case implies.
 */
export function ExperienceTab() {
  const { tenant, setUseCase, setSiwLayout } = useTenant();
  const app = tenant.app;
  const useCase = getUseCase(app.useCase);
  const vertical = getVertical(app.vertical);
  const brand = getBrand(app.brandId);

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card className="p-5">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-medium">Configure & launch</h3>
          <Badge>single dial · re-skins app + SIW</Badge>
        </div>
        <p
          className="text-xs mb-4"
          style={{ color: "var(--vertical-muted)" }}
        >
          Pick the use case and a sign-in layout, push the branding to
          Okta, then launch the real hosted widget. Everything you act on
          lives here. The gallery below is a visual reference for the
          layouts.
        </p>

        <Card
          variant="surface-strong"
          className="p-4 mb-4"
          style={{ borderLeft: `4px solid ${vertical.swatch.accent}` }}
        >
          <div className="flex items-center gap-3 mb-4">
            <VerticalScope vertical={app.vertical} fillBackground={false}>
              <PreviewSwatch
                mark={brand.mark}
                shape={brand.shape ?? "circle"}
              />
            </VerticalScope>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">
                {brand.name} · {useCase.label}
              </div>
              <div
                className="text-[11px] truncate"
                style={{ color: "var(--vertical-muted)" }}
              >
                {vertical.name} · {getSiwLayout(tenant.siwLayout).label}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <div>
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
            <div>
              <Label>Sign-in layout</Label>
              <Select
                value={tenant.siwLayout}
                onValueChange={(v) => setSiwLayout(v as SiwLayoutId)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SIW_LAYOUTS.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <LaunchControls tenant={tenant} />
        </Card>

        <p
          className="text-[11px]"
          style={{ color: "var(--vertical-muted)" }}
        >
          {useCase.description}
        </p>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-medium">Sign-In experiences</h3>
          <Badge>
            {SIW_LAYOUTS.length} variations · {HOSTED_LAYOUTS.length} hosted ·{" "}
            {SDK_LAYOUTS.length} SDK
          </Badge>
        </div>
        <p
          className="text-xs mb-5"
          style={{ color: "var(--vertical-muted)" }}
        >
          Two delivery tracks against the same Okta tenant. Hosted Sign-In
          Widget compresses go-to-market and lowers ongoing operational
          cost by letting Okta own the form. The auth-js SDK track puts
          the customer in full control of the surface for cases where
          brand premium or product integration rules out a redirect.
        </p>

        <SiwLayoutGroup
          title="Hosted Sign-In Widget"
          subtitle="Drop in, theme via CSS tokens. Lowest integration cost."
          layouts={HOSTED_LAYOUTS}
          activeId={tenant.siwLayout}
          onSelect={setSiwLayout}
        />

        <div className="mt-6">
          <SiwLayoutGroup
            title="auth-js SDK"
            subtitle="Customer-built UI. Pixel-perfect brand. SDK handles the transaction."
            layouts={SDK_LAYOUTS}
            activeId={tenant.siwLayout}
            onSelect={setSiwLayout}
          />
        </div>
      </Card>
    </div>
  );
}

interface PushState {
  status: "idle" | "pushing" | "ok" | "error";
  message?: string;
}

/**
 * The action row: publish (Push to Okta) then view (Launch SIW), side by
 * side so the operator never has to scroll between selecting and acting.
 *
 * - Push (live orgs with M2M only) sends the active vertical + brand +
 *   layout to the org over the Management API; the result also lands in
 *   the API Activity panel. Disabled for SDK-track layouts, which are not
 *   hosted-widget pages.
 * - Launch opens the real authorize redirect on a live org (showing
 *   whatever was last published), or the simulated sign-in page on a mock
 *   org. It does not publish — that stays an explicit, separate step.
 */
function LaunchControls({ tenant }: { tenant: TenantRecord }) {
  const [state, setState] = useState<PushState>({ status: "idle" });

  const orgId = tenant.orgId;
  const layoutId = tenant.siwLayout;
  const live = !!tenant.live;
  const pushEnabled = !!tenant.live?.brandPushEnabled;
  const hosted = HOSTED_LAYOUTS.some((l) => l.id === layoutId);

  const launchHref = live
    ? `/${orgId}/login?return_to=${encodeURIComponent(`/${orgId}/manage`)}`
    : `/${orgId}/signin?layout=${layoutId}&return_to=/${orgId}/manage`;

  async function push() {
    setState({ status: "pushing" });
    try {
      const res = await fetch(`/${orgId}/api/brand/push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: tenant.app.vertical,
          brandId: tenant.app.brandId,
          layoutId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState({
          status: "ok",
          message: `Theme ${data.themeStatus} · sign-in page ${data.pageStatus}${
            data.logoStatus ? ` · logo ${data.logoStatus}` : ""
          } · primary ${data.primaryColor}`,
        });
      } else {
        setState({ status: "error", message: data.error ?? `Push failed (${res.status})` });
      }
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Network error" });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {pushEnabled && (
          <Button
            onClick={push}
            variant="accent"
            size="sm"
            className="flex-1"
            disabled={state.status === "pushing" || !hosted}
          >
            {state.status === "pushing" ? "Pushing…" : "Push to Okta ↑"}
          </Button>
        )}
        <Button asChild variant={pushEnabled ? "outline" : "accent"} size="sm" className="flex-1">
          <Link href={launchHref} target="_blank">
            Launch SIW ↗
          </Link>
        </Button>
      </div>

      {pushEnabled && !hosted && (
        <p className="text-[11px]" style={{ color: "var(--vertical-muted)" }}>
          SDK-track layouts render in the customer&apos;s own app and are not published to the hosted
          sign-in page. Pick a hosted layout to push.
        </p>
      )}

      {state.status === "ok" && <Badge variant="accent">Pushed · {state.message}</Badge>}
      {state.status === "error" && (
        <p className="text-[11px]" style={{ color: "#b91c1c" }}>
          {state.message}
        </p>
      )}
    </div>
  );
}

function SiwLayoutGroup({
  title,
  subtitle,
  layouts,
  activeId,
  onSelect,
}: {
  title: string;
  subtitle: string;
  layouts: SiwLayout[];
  activeId: SiwLayoutId;
  onSelect: (id: SiwLayoutId) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h4 className="text-sm font-medium">{title}</h4>
          <p
            className="text-[11px]"
            style={{ color: "var(--vertical-muted)" }}
          >
            {subtitle}
          </p>
        </div>
        <Badge variant="outline">{layouts.length} layouts</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {layouts.map((layout) => {
          const active = activeId === layout.id;
          return (
            <Card
              key={layout.id}
              variant="surface-strong"
              className="p-3 flex flex-col gap-2"
              style={{
                borderColor: active
                  ? "var(--vertical-accent)"
                  : "var(--vertical-border)",
                borderWidth: active ? "2px" : "1px",
              }}
            >
              <SiwLayoutPreview id={layout.id} />
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{layout.label}</span>
                  {active && <Badge variant="accent">Active</Badge>}
                </div>
                <p
                  className="text-[11px] mt-0.5"
                  style={{ color: "var(--vertical-muted)" }}
                >
                  {layout.description}
                </p>
              </div>
              <Button
                onClick={() => onSelect(layout.id)}
                variant={active ? "ghost" : "accent"}
                size="sm"
                className="w-full"
                disabled={active}
              >
                {active ? "Selected" : "Set active"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Tiny visual hint of each SIW layout's gestalt.
 *
 * These are token-driven mini-mocks — they read from the active
 * vertical so the previews stay coherent with whatever brand
 * the operator has selected. Cheaper to render than embedding
 * the full HostedSiw, but conveys layout intent at a glance.
 */
function SiwLayoutPreview({ id }: { id: SiwLayoutId }) {
  const containerStyle: React.CSSProperties = {
    height: 96,
    borderRadius: "var(--radius-okta-sm)",
    border: "1px solid var(--vertical-border)",
    overflow: "hidden",
    position: "relative",
  };

  if (id === "default") {
    return (
      <div
        style={{
          ...containerStyle,
          background: "var(--vertical-bg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ height: 10, background: "var(--vertical-surface-strong)" }} />
        <div className="flex-1 flex items-center justify-center">
          <div
            style={{
              width: 50,
              height: 56,
              background: "var(--vertical-surface)",
              borderTop: "2px solid var(--vertical-accent)",
              borderRadius: 3,
            }}
          />
        </div>
        <div style={{ height: 10, background: "var(--vertical-surface-strong)" }} />
      </div>
    );
  }

  if (id === "minimal") {
    return (
      <div
        style={{
          ...containerStyle,
          background: "var(--vertical-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 64,
            background: "var(--vertical-surface)",
            borderRadius: 3,
          }}
        />
      </div>
    );
  }

  if (id === "split-hero") {
    return (
      <div
        style={{
          ...containerStyle,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
        }}
      >
        <div
          style={{
            background:
              "linear-gradient(135deg, var(--vertical-accent) 0%, color-mix(in oklab, var(--vertical-accent) 55%, var(--vertical-bg)) 100%)",
          }}
        />
        <div
          style={{
            background: "var(--vertical-bg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 36,
              height: 50,
              background: "var(--vertical-surface)",
              borderRadius: 3,
            }}
          />
        </div>
      </div>
    );
  }

  if (id === "glass") {
    return (
      <div
        style={{
          ...containerStyle,
          background:
            "linear-gradient(140deg, color-mix(in oklab, var(--vertical-accent) 65%, var(--vertical-bg)) 0%, var(--vertical-bg) 55%, color-mix(in oklab, var(--vertical-accent) 35%, var(--vertical-bg)) 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 50,
            height: 60,
            background: "color-mix(in oklab, var(--vertical-surface) 55%, transparent)",
            backdropFilter: "blur(4px)",
            border: "1px solid color-mix(in oklab, var(--vertical-fg) 12%, transparent)",
            borderRadius: 4,
          }}
        />
      </div>
    );
  }

  if (id === "fullscreen") {
    return (
      <div
        style={{
          ...containerStyle,
          background:
            "radial-gradient(at 25% 20%, color-mix(in oklab, var(--vertical-accent) 70%, var(--vertical-bg)) 0%, transparent 45%), radial-gradient(at 80% 90%, color-mix(in oklab, var(--vertical-accent) 50%, var(--vertical-bg)) 0%, transparent 50%), var(--vertical-bg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 46,
            height: 56,
            background: "var(--vertical-surface-strong)",
            border: "1px solid var(--vertical-border)",
            borderRadius: 4,
          }}
        />
      </div>
    );
  }

  if (id === "branded") {
    return (
      <div
        style={{
          ...containerStyle,
          background: "var(--vertical-bg)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 38,
            background: "var(--vertical-surface)",
            borderBottom: "1px solid var(--vertical-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: "999px",
              background: "var(--vertical-accent)",
            }}
          />
        </div>
        <div className="flex-1 flex items-start justify-center pt-1">
          <div
            style={{
              width: 56,
              height: 44,
              background: "var(--vertical-surface-strong)",
              borderRadius: 3,
              marginTop: 4,
            }}
          />
        </div>
      </div>
    );
  }

  // SDK-driven previews. The visual idiom for these is the absence
  // of Okta chrome — the form floats inside a generic product
  // surface to communicate "this is the customer's UI, not Okta's".
  if (id === "sdk-inline") {
    return (
      <div
        style={{
          ...containerStyle,
          background: "var(--vertical-bg)",
          padding: 8,
          display: "flex",
          flexDirection: "column",
          gap: 5,
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 32,
            height: 6,
            background: "var(--vertical-accent)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: "85%",
            height: 9,
            background: "var(--vertical-surface-strong)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: "85%",
            height: 9,
            background: "var(--vertical-surface-strong)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: "55%",
            height: 9,
            background: "var(--vertical-accent)",
            borderRadius: 2,
            marginTop: 2,
          }}
        />
      </div>
    );
  }

  if (id === "sdk-stepped") {
    return (
      <div
        style={{
          ...containerStyle,
          background: "var(--vertical-bg)",
          padding: 8,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          justifyContent: "center",
        }}
      >
        {/* Step indicator dots */}
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 10,
                height: 10,
                borderRadius: "999px",
                background:
                  i === 1 ? "var(--vertical-accent)" : "var(--vertical-surface-strong)",
                border:
                  i === 1
                    ? "1px solid var(--vertical-accent)"
                    : "1px solid var(--vertical-border)",
              }}
            />
          ))}
          <div
            style={{
              flex: 1,
              height: 1,
              background: "var(--vertical-border)",
              marginLeft: 4,
            }}
          />
        </div>
        <div
          style={{
            width: "70%",
            height: 9,
            background: "var(--vertical-surface-strong)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: "55%",
            height: 9,
            background: "var(--vertical-accent)",
            borderRadius: 2,
          }}
        />
      </div>
    );
  }

  if (id === "sdk-passkey") {
    return (
      <div
        style={{
          ...containerStyle,
          background:
            "radial-gradient(circle at 50% 0%, color-mix(in oklab, var(--vertical-accent) 28%, var(--vertical-bg)) 0%, var(--vertical-bg) 70%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "999px",
            background:
              "color-mix(in oklab, var(--vertical-accent) 22%, transparent)",
            border: "1px solid var(--vertical-accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--vertical-accent)",
          }}
        >
          <svg
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 11c0 5-1 7-2 9" />
            <path d="M8 9a4 4 0 1 1 8 0v1c0 4-1 6-2 9" />
            <path d="M5 13a7 7 0 0 1 1-7" />
          </svg>
        </div>
        <div
          style={{
            width: 56,
            height: 6,
            background: "var(--vertical-accent)",
            borderRadius: 2,
          }}
        />
        <div
          style={{
            width: 40,
            height: 5,
            background: "var(--vertical-surface-strong)",
            borderRadius: 2,
          }}
        />
      </div>
    );
  }

  return null;
}

function PreviewSwatch({
  mark,
  shape,
}: {
  mark: string;
  shape: "circle" | "square" | "rounded";
}) {
  const radius =
    shape === "circle" ? "999px" : shape === "square" ? "0.25rem" : "0.5rem";
  return (
    <span
      aria-hidden
      style={{
        width: 36,
        height: 36,
        borderRadius: radius,
        background: "var(--vertical-accent)",
        color: "var(--vertical-bg)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "0.7rem",
        fontWeight: 600,
        boxShadow:
          "0 0 0 4px color-mix(in oklab, var(--vertical-accent) 24%, transparent)",
      }}
    >
      {mark}
    </span>
  );
}
