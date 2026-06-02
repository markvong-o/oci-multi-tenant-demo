"use client";

import { useState } from "react";
import { useTenant } from "../TenantProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

/**
 * M2M test tab — exercise client_credentials flows.
 *
 * The PRD's "M2M Connection Testing & Validation" capability:
 * one-click test with instant pass/fail, granted scopes, and
 * cURL replay. The scaffold simulates the flow against the
 * configured tenant — wire `fetch` to your live org to swap in
 * a real call.
 */
export function M2MTestTab() {
  const { tenant } = useTenant();
  const [auth, setAuth] = useState<"client_secret_basic" | "private_key_jwt">(
    "client_secret_basic",
  );
  const [dpop, setDpop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    scopes: string[];
    durationMs: number;
    expiresIn: number;
  } | null>(null);

  function run() {
    setBusy(true);
    setResult(null);
    setTimeout(() => {
      setBusy(false);
      setResult({
        ok: true,
        scopes: [
          "okta.brands.manage",
          "okta.apps.read",
          "okta.users.manage",
        ],
        durationMs: 132 + Math.round(Math.random() * 90),
        expiresIn: 3600,
      });
    }, 700);
  }

  const curl = `curl -X POST https://${tenant.orgDomain}/oauth2/v1/token \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
${
  auth === "client_secret_basic"
    ? '  -u "$CLIENT_ID:$CLIENT_SECRET" \\'
    : '  -d "client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion=<JWT>" \\'
}
${dpop ? '  -H "DPoP: <proof-jwt>" \\' : ""}
  -d "grant_type=client_credentials&scope=okta.brands.manage okta.apps.read"`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="p-5">
        <h3 className="font-medium mb-1">Client authentication</h3>
        <p
          className="text-xs mb-4"
          style={{ color: "var(--vertical-muted)" }}
        >
          Choose how the M2M client proves itself to the token endpoint.
        </p>

        <div className="grid grid-cols-2 gap-2 mb-4">
          {(
            [
              ["client_secret_basic", "client_secret_basic"],
              ["private_key_jwt", "private_key_jwt"],
            ] as const
          ).map(([key, label]) => {
            const active = auth === key;
            return (
              <Button
                key={key}
                onClick={() => setAuth(key)}
                variant={active ? "outline" : "subtle"}
                size="sm"
                className="font-mono justify-start h-auto py-3"
              >
                {label}
              </Button>
            );
          })}
        </div>

        <label className="flex items-center justify-between text-sm mb-4 gap-4">
          <span>
            DPoP token binding
            <span
              className="block text-xs mt-0.5"
              style={{ color: "var(--vertical-muted)" }}
            >
              Bind the access token to an ephemeral RSA key pair.
            </span>
          </span>
          <Switch
            checked={dpop}
            onCheckedChange={setDpop}
            aria-label="Toggle DPoP token binding"
          />
        </label>

        <Button
          onClick={run}
          disabled={busy}
          variant="accent"
          size="default"
          className="w-full"
        >
          {busy ? "Acquiring token..." : "Run M2M test"}
        </Button>

        {result && (
          <Card
            variant="surface-strong"
            className="mt-4 p-3 text-xs"
            style={{ borderColor: "var(--vertical-accent)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: "var(--vertical-accent)" }}>
                ✓ Token acquired
              </span>
              <span style={{ color: "var(--vertical-muted)" }}>
                {result.durationMs}ms · expires in {result.expiresIn}s
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {result.scopes.map((s) => (
                <Badge key={s} variant="outline">
                  {s}
                </Badge>
              ))}
            </div>
          </Card>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="font-medium mb-1">cURL replay</h3>
        <p
          className="text-xs mb-3"
          style={{ color: "var(--vertical-muted)" }}
        >
          Copy and paste into your terminal. Substitutes `$CLIENT_ID` /
          `$CLIENT_SECRET` from your environment.
        </p>
        <pre className="code-block">{curl}</pre>
      </Card>
    </div>
  );
}
