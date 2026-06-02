"use client";

import { useState } from "react";
import { useTenant } from "./TenantProvider";
import { Card } from "@/components/ui/card";

/**
 * OIDC/SAML configuration overlay.
 *
 * Mirrors the PRD's "AppSettingsPanel" — surfaces the live
 * protocol, issuer, client ID, redirect URI, scopes, and assigned
 * use case. Reads from the tenant's currently active protocol
 * variant so swapping the variant via DemoControls updates the
 * panel in lockstep, reinforcing that the demo is wired to a real
 * Okta integration model rather than a screenshot.
 */
export function AppSettingsPanel() {
  const { tenant } = useTenant();
  const app = tenant.app;
  const variant = app.variants[app.activeVariant];
  const [open, setOpen] = useState(true);
  const issuer = `https://${tenant.orgDomain}/oauth2/${tenant.authServer}`;

  const Row = ({
    label,
    value,
  }: {
    label: string;
    value: React.ReactNode;
  }) => (
    <div
      className="flex items-start justify-between gap-4 py-1.5 text-xs"
      style={{ borderBottom: "1px dashed var(--vertical-border)" }}
    >
      <span style={{ color: "var(--vertical-muted)" }}>{label}</span>
      <span className="font-mono text-right break-all">{value}</span>
    </div>
  );

  return (
    <Card
      role="complementary"
      className="p-4 w-full md:w-[340px] flex-none"
    >
      <>
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between mb-2"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ background: "var(--vertical-accent)" }}
            />
            <span className="text-sm font-medium">Auth configuration</span>
          </div>
          <span
            className="text-xs"
            style={{ color: "var(--vertical-muted)" }}
          >
            {open ? "Hide" : "Show"}
          </span>
        </button>
        {open && (
          <div>
            <Row label="Variant" value={variant.label} />
            <Row label="Protocol" value={variant.protocol} />
            <Row label="Implementation" value={variant.implementation} />
            <Row label="Issuer" value={issuer} />
            <Row label="Client ID" value={variant.clientId} />
            {variant.clientSecret && (
              <Row label="Client secret" value={variant.clientSecret} />
            )}
            <Row label="Redirect URI" value={variant.redirectUri} />
            <Row label="Scopes" value={variant.scopes.join(" ")} />
            <Row label="Use case" value={app.useCase} />
            <Row
              label="Step-up MFA"
              value={tenant.features.stepUp ? "enabled" : "disabled"}
            />
            <Row
              label="DPoP"
              value={tenant.features.dpop ? "bound" : "off"}
            />
          </div>
        )}
      </>
    </Card>
  );
}
