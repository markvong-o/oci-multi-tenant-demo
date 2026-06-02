"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useTenant } from "./TenantProvider";
import { VerticalScope } from "./VerticalScope";
import { getBrand } from "@/lib/brands";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Auth gate for the single demo app.
 *
 * Renders a "Continue with Okta" splash if the mock session is
 * absent, then routes to /signin?return_to=… mirroring the
 * OAuth authorize → login redirect arc. The splash adopts the
 * app's vertical + brand so the redirect arc visually matches
 * the destination.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { tenant } = useTenant();
  const { hydrated, session } = useAuth();
  const router = useRouter();
  const app = tenant.app;
  const variant = app.variants[app.activeVariant];
  const brand = getBrand(app.brandId);

  // Avoid a hydration flash. Rendered in the same shape the
  // splash would render so layout doesn't jump.
  if (!hydrated) {
    return <div style={{ minHeight: "60vh" }} aria-hidden />;
  }

  if (session) {
    return <>{children}</>;
  }

  const returnTo = `/${tenant.orgId}`;
  // Live orgs go through the real OIDC authorize redirect; mock orgs use
  // the simulated hosted sign-in page.
  const signInHref = tenant.live
    ? `/${tenant.orgId}/login?return_to=${encodeURIComponent(returnTo)}`
    : `/${tenant.orgId}/signin?return_to=${encodeURIComponent(returnTo)}`;

  function go() {
    if (tenant.live) {
      // Full navigation so the 302 to Okta is followed by the browser.
      window.location.assign(signInHref);
      return;
    }
    router.push(signInHref);
  }

  return (
    <VerticalScope
      vertical={app.vertical}
      className="min-h-[calc(100vh-3.5rem)]"
    >
      <main className="max-w-[920px] mx-auto px-6 py-12">
        <div className="surface p-8 md:p-10">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <Badge variant="accent">Sign-in required</Badge>
            <Badge>{brand.name}</Badge>
            <Badge>{variant.protocol}</Badge>
          </div>
          <h1
            className="text-3xl md:text-4xl font-medium tracking-tight mb-2"
            style={{ letterSpacing: "-0.02em" }}
          >
            Continue to {app.name}
          </h1>
          <p
            className="max-w-xl mb-6"
            style={{ color: "var(--vertical-muted)" }}
          >
            You&apos;ll be redirected to {brand.name}&apos;s hosted Sign-In
            Widget on {tenant.orgDomain}. Once signed in, this surface
            renders fully branded for the active vertical.
          </p>

          <Button onClick={go} variant="accent" size="lg">
            Continue with Okta →
          </Button>

          <div
            className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
            style={{ color: "var(--vertical-muted)" }}
          >
            <Detail label="Authorization" value={variant.protocol} />
            <Detail label="Scopes" value={variant.scopes.join(" ")} />
            <Detail label="redirect_uri" value={variant.redirectUri} />
          </div>

          <div
            className="mt-6 pt-6 text-xs"
            style={{
              borderTop: "1px solid var(--vertical-border)",
              color: "var(--vertical-muted)",
            }}
          >
            What happens next:{" "}
            <span style={{ color: "var(--vertical-fg)" }}>
              authorize → hosted Sign-In Widget → callback → tokens →{" "}
              {app.name} renders.
            </span>
          </div>
        </div>
      </main>
    </VerticalScope>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="surface-strong px-3 py-2"
      style={{ borderRadius: "var(--radius-okta-sm)" }}
    >
      <div
        className="text-[10px] uppercase tracking-widest mb-0.5"
        style={{ color: "var(--vertical-muted)" }}
      >
        {label}
      </div>
      <div className="font-mono text-[11px] break-all">{value}</div>
    </div>
  );
}
