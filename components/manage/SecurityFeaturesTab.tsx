"use client";

import type { FeatureFlags } from "@/lib/types";
import { useTenant } from "../TenantProvider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

/**
 * Security features tab — the 9 feature flags from the PRD.
 *
 * Each toggle controls visibility of UI surfaces and (in a real
 * deployment) activates corresponding server-side endpoints.
 * The order roughly follows the conversation arc:
 *   start with SSO, layer in MFA, ITP, automation, FGA.
 */

interface FeatureMeta {
  key: keyof FeatureFlags;
  label: string;
  blurb: string;
}

const FEATURES: FeatureMeta[] = [
  {
    key: "stepUp",
    label: "Adaptive MFA / Step-Up",
    blurb: "ACR/AMR-based step-up for sensitive transactions across all apps.",
  },
  {
    key: "slo",
    label: "Single Logout (SLO)",
    blurb: "Front- and back-channel logout cascades from any sub-app.",
  },
  {
    key: "universalLogout",
    label: "Universal Logout",
    blurb: "Admin-triggered global revocation. Watch sessions die in seconds.",
  },
  {
    key: "ssf",
    label: "Shared Signals (SSF)",
    blurb: "Bi-directional SET event streams between Okta and apps.",
  },
  {
    key: "dpop",
    label: "DPoP token binding",
    blurb: "Ephemeral key proof-of-possession on every protected API call.",
  },
  {
    key: "ciba",
    label: "CIBA (backchannel)",
    blurb: "Out-of-band auth for call center, kiosk, IoT scenarios.",
  },
  {
    key: "fga",
    label: "Fine-Grained Authorization",
    blurb: "Relationship-based access control on documents and resources.",
  },
  {
    key: "scim",
    label: "SCIM 2.0 provisioning",
    blurb: "Just-in-time create, deprovision on offboarding.",
  },
  {
    key: "captcha",
    label: "CAPTCHA / bot protection",
    blurb: "hCaptcha or reCAPTCHA at the sign-in widget level.",
  },
];

export function SecurityFeaturesTab() {
  const { tenant, setFeature } = useTenant();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {FEATURES.map((f) => {
        const enabled = tenant.features[f.key];
        return (
          <Card
            key={f.key}
            className="p-4 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-medium">{f.label}</h3>
                <Badge variant={enabled ? "accent" : "default"}>
                  {enabled ? "On" : "Off"}
                </Badge>
              </div>
              <p
                className="text-xs"
                style={{ color: "var(--vertical-muted)" }}
              >
                {f.blurb}
              </p>
            </div>
            <Switch
              checked={enabled}
              onCheckedChange={(v) => setFeature(f.key, v)}
              aria-label={`Toggle ${f.label}`}
            />
          </Card>
        );
      })}
    </div>
  );
}
