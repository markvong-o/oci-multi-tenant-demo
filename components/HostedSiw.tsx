"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { OktaMark } from "./OktaMark";
import {
  SdkInlineLayout,
  SdkPasskeyLayout,
  SdkSteppedLayout,
} from "./SdkSiw";
import { useTenant } from "./TenantProvider";
import { VerticalScope } from "./VerticalScope";
import { getBrand } from "@/lib/brands";
import type { SiwLayoutId } from "@/lib/siw-layouts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Simulated Okta-hosted Sign-In Widget.
 *
 * Visual mock — renders the chrome a real customer would see when
 * redirected to https://{org}.okta.com/login. The widget's theme
 * and brand mark come from the tenant's single demo app, so
 * swapping the use case via DemoControls or the Experience tab
 * instantly re-skins the SIW the next time the audience hits it.
 *
 * Six layout variations (`lib/siw-layouts.ts`) demonstrate that
 * the same hosted surface can ship as anything from a centered
 * card to a full-bleed brand experience without changing the
 * underlying integration. All layouts are token-driven, so a
 * single layout reads correctly across every vertical theme.
 *
 * Submitting the form persists a mock session via AuthProvider
 * and routes back to the originating surface, mirroring the
 * authorization code → callback shape without any real OAuth.
 */

interface HostedSiwProps {
  returnTo: string;
  layoutOverride?: SiwLayoutId;
}

export function HostedSiw({ returnTo, layoutOverride }: HostedSiwProps) {
  const { tenant } = useTenant();
  const { signIn } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const queryLayout = params.get("layout") as SiwLayoutId | null;
  const layout: SiwLayoutId =
    layoutOverride ?? queryLayout ?? tenant.siwLayout;

  const app = tenant.app;
  const variant = app.variants[app.activeVariant];
  const brand = getBrand(app.brandId);

  const [email, setEmail] = useState("morgan.lee@acme.com");
  const [password, setPassword] = useState("•••••••••••");
  const [busy, setBusy] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    // Brief delay so the audience can register the redirect → callback arc.
    setTimeout(() => {
      signIn(email);
      router.replace(returnTo);
    }, 500);
  }

  const formProps: SiwFormProps = {
    appName: app.name,
    displayName: tenant.displayName,
    protocol: variant.protocol,
    captcha: tenant.features.captcha,
    email,
    password,
    busy,
    onEmail: setEmail,
    onPassword: setPassword,
    onSubmit,
  };

  const brandProps: SiwBrandProps = {
    mark: brand.mark,
    name: brand.name,
    shape: brand.shape ?? "circle",
  };

  const chromeProps: SiwChromeProps = {
    orgDomain: tenant.orgDomain,
    brandName: brand.name,
    redirectPath: `/${tenant.orgId}${variant.redirectUri}`,
    layoutLabel: layout,
  };

  return (
    <VerticalScope vertical={app.vertical} className="min-h-screen flex flex-col">
      {layout === "default" && (
        <DefaultLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "minimal" && (
        <MinimalLayout form={formProps} brand={brandProps} />
      )}
      {layout === "split-hero" && (
        <SplitHeroLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "glass" && (
        <GlassLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "fullscreen" && (
        <FullscreenLayout form={formProps} brand={brandProps} />
      )}
      {layout === "branded" && (
        <BrandedLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "sdk-inline" && (
        <SdkInlineLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "sdk-stepped" && (
        <SdkSteppedLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
      {layout === "sdk-passkey" && (
        <SdkPasskeyLayout
          form={formProps}
          brand={brandProps}
          chrome={chromeProps}
        />
      )}
    </VerticalScope>
  );
}

/* ============================================================
 * Layouts
 * ----------------------------------------------------------*/

function DefaultLayout({
  form,
  brand,
  chrome,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
  chrome: SiwChromeProps;
}) {
  return (
    <>
      <ChromeHeader {...chrome} />
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <section
          className="surface w-full max-w-[420px] p-8"
          style={{
            borderTop: "4px solid var(--vertical-accent)",
            background: "var(--vertical-surface)",
          }}
        >
          <div className="flex items-center justify-center mb-5">
            <SiwBrandMark {...brand} />
          </div>
          <SiwForm {...form} />
        </section>
      </div>
      <ChromeFooter
        brandName={chrome.brandName}
        redirectPath={chrome.redirectPath}
      />
    </>
  );
}

function MinimalLayout({
  form,
  brand,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
}) {
  return (
    <div className="flex-1 flex items-stretch">
      <section className="w-full max-w-md mx-auto self-center px-6 py-12">
        <div className="flex items-center justify-center mb-5">
          <SiwBrandMark {...brand} />
        </div>
        <SiwForm {...form} />
      </section>
    </div>
  );
}

function SplitHeroLayout({
  form,
  brand,
  chrome,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
  chrome: SiwChromeProps;
}) {
  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
      {/* Hero panel */}
      <aside
        className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--vertical-accent) 0%, color-mix(in oklab, var(--vertical-accent) 55%, var(--vertical-bg)) 100%)",
          color: "var(--vertical-bg)",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 80% 0%, color-mix(in oklab, white 25%, transparent), transparent 55%)",
          }}
        />
        <div className="relative flex items-center gap-2">
          <OktaMark size={20} tone="muted" />
          <span
            className="text-xs"
            style={{ color: "color-mix(in oklab, var(--vertical-bg) 75%, transparent)" }}
          >
            {chrome.orgDomain}
          </span>
        </div>
        <div className="relative">
          <SiwBrandMark {...brand} inverted />
          <h2
            className="mt-6 text-3xl font-medium tracking-tight"
            style={{ letterSpacing: "-0.02em", lineHeight: 1.15 }}
          >
            One identity surface across every brand and vertical.
          </h2>
          <p
            className="mt-3 text-sm"
            style={{ color: "color-mix(in oklab, var(--vertical-bg) 78%, transparent)" }}
          >
            Reduces the operational cost of running per-brand login
            stacks while keeping go-to-market timelines short.
          </p>
        </div>
        <div
          className="relative text-[11px]"
          style={{ color: "color-mix(in oklab, var(--vertical-bg) 70%, transparent)" }}
        >
          Hosted Sign-In Widget · split-hero
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <section className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center mb-5">
            <SiwBrandMark {...brand} />
          </div>
          <SiwForm {...form} />
        </section>
      </div>
    </div>
  );
}

function GlassLayout({
  form,
  brand,
  chrome,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
  chrome: SiwChromeProps;
}) {
  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(140deg, color-mix(in oklab, var(--vertical-accent) 65%, var(--vertical-bg)) 0%, var(--vertical-bg) 55%, color-mix(in oklab, var(--vertical-accent) 35%, var(--vertical-bg)) 100%)",
      }}
    >
      {/* Decorative blobs */}
      <div
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          width: 480,
          height: 480,
          top: "-10%",
          left: "-8%",
          borderRadius: "999px",
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--vertical-accent) 70%, transparent) 0%, transparent 65%)",
          filter: "blur(40px)",
        }}
      />
      <div
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          width: 380,
          height: 380,
          bottom: "-12%",
          right: "-8%",
          borderRadius: "999px",
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--vertical-accent) 55%, transparent) 0%, transparent 65%)",
          filter: "blur(50px)",
        }}
      />

      <section
        className="relative w-full max-w-[420px] p-8"
        style={{
          background:
            "color-mix(in oklab, var(--vertical-surface) 55%, transparent)",
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          border:
            "1px solid color-mix(in oklab, var(--vertical-fg) 12%, transparent)",
          borderRadius: "var(--radius-okta-md)",
          boxShadow:
            "0 30px 60px -20px color-mix(in oklab, black 50%, transparent)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <SiwBrandMark {...brand} compact />
          <span
            className="text-[10px] uppercase tracking-widest"
            style={{ color: "var(--vertical-muted)" }}
          >
            {chrome.orgDomain}
          </span>
        </div>
        <SiwForm {...form} />
      </section>
    </div>
  );
}

function FullscreenLayout({
  form,
  brand,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
}) {
  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{
        background:
          "radial-gradient(at 25% 20%, color-mix(in oklab, var(--vertical-accent) 70%, var(--vertical-bg)) 0%, transparent 45%), radial-gradient(at 80% 90%, color-mix(in oklab, var(--vertical-accent) 50%, var(--vertical-bg)) 0%, transparent 50%), var(--vertical-bg)",
      }}
    >
      {/* Subtle grid overlay for tech feel */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in oklab, var(--vertical-fg) 6%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--vertical-fg) 6%, transparent) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 75%)",
        }}
      />

      <section
        className="relative w-full max-w-[400px] p-8"
        style={{
          background: "var(--vertical-surface-strong)",
          border: "1px solid var(--vertical-border)",
          borderRadius: "var(--radius-okta-md)",
          boxShadow:
            "0 40px 80px -20px color-mix(in oklab, black 65%, transparent)",
        }}
      >
        <div className="flex items-center justify-center mb-5">
          <SiwBrandMark {...brand} />
        </div>
        <SiwForm {...form} />
      </section>
    </div>
  );
}

function BrandedLayout({
  form,
  brand,
  chrome,
}: {
  form: SiwFormProps;
  brand: SiwBrandProps;
  chrome: SiwChromeProps;
}) {
  const radius =
    brand.shape === "circle"
      ? "999px"
      : brand.shape === "square"
        ? "0.25rem"
        : "0.5rem";

  return (
    <>
      <header
        className="px-6 py-10 text-center"
        style={{
          background: "var(--vertical-surface)",
          borderBottom: "1px solid var(--vertical-border)",
        }}
      >
        <div className="flex items-center justify-center mb-4">
          <span
            aria-hidden
            style={{
              width: 64,
              height: 64,
              borderRadius: radius,
              background: "var(--vertical-accent)",
              color: "var(--vertical-bg)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              boxShadow:
                "0 0 0 8px color-mix(in oklab, var(--vertical-accent) 18%, transparent)",
            }}
          >
            {brand.mark}
          </span>
        </div>
        <h1
          className="text-2xl font-medium tracking-tight"
          style={{ letterSpacing: "-0.02em" }}
        >
          {brand.name}
        </h1>
        <p
          className="text-xs mt-1"
          style={{ color: "var(--vertical-muted)" }}
        >
          Sign in to continue · {chrome.orgDomain}
        </p>
      </header>

      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <section
          className="w-full max-w-[420px] p-8"
          style={{
            background: "var(--vertical-surface-strong)",
            border: "1px solid var(--vertical-border)",
            borderRadius: "var(--radius-okta-md)",
          }}
        >
          <SiwForm {...form} hideTitle />
        </section>
      </div>

      <ChromeFooter
        brandName={chrome.brandName}
        redirectPath={chrome.redirectPath}
      />
    </>
  );
}

/* ============================================================
 * Shared SIW pieces
 * ----------------------------------------------------------*/

interface SiwFormProps {
  appName: string;
  displayName: string;
  protocol: string;
  captcha: boolean;
  email: string;
  password: string;
  busy: boolean;
  onEmail: (v: string) => void;
  onPassword: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

function SiwForm({
  appName,
  displayName,
  protocol,
  captcha,
  email,
  password,
  busy,
  onEmail,
  onPassword,
  onSubmit,
  hideTitle,
}: SiwFormProps & { hideTitle?: boolean }) {
  return (
    <>
      {!hideTitle && (
        <>
          <h1
            className="text-xl font-medium tracking-tight text-center mb-1"
            style={{ letterSpacing: "-0.01em" }}
          >
            Sign in to {appName}
          </h1>
          <p
            className="text-xs text-center mb-6"
            style={{ color: "var(--vertical-muted)" }}
          >
            {displayName} · {protocol}
          </p>
        </>
      )}

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <Label htmlFor="siw-username" className="mb-1.5 text-xs">
            Username
          </Label>
          <Input
            id="siw-username"
            type="email"
            value={email}
            autoFocus
            onChange={(e) => onEmail(e.target.value)}
            className="py-2.5"
          />
        </div>
        <div>
          <Label htmlFor="siw-password" className="mb-1.5 text-xs">
            Password
          </Label>
          <Input
            id="siw-password"
            type="password"
            value={password}
            onChange={(e) => onPassword(e.target.value)}
            className="py-2.5"
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="accent-current"
              style={{ accentColor: "var(--vertical-accent)" }}
            />
            <span style={{ color: "var(--vertical-muted)" }}>
              Keep me signed in
            </span>
          </label>
          <a
            href="#"
            className="underline underline-offset-4"
            style={{ color: "var(--vertical-accent)" }}
            onClick={(e) => e.preventDefault()}
          >
            Forgot password?
          </a>
        </div>

        <Button
          type="submit"
          disabled={busy}
          variant="accent"
          size="lg"
          className="w-full"
        >
          {busy ? "Authenticating..." : "Sign in"}
        </Button>
      </form>

      <Divider label="or" />

      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" size="sm" type="button">
          Continue with Okta FastPass
        </Button>
        <Button variant="ghost" size="sm" type="button">
          Sign in with Google
        </Button>
        <Button variant="ghost" size="sm" type="button">
          Microsoft
        </Button>
        <Button variant="ghost" size="sm" type="button">
          Apple
        </Button>
      </div>

      {captcha && (
        <p
          className="text-[11px] text-center mt-5"
          style={{ color: "var(--vertical-muted)" }}
        >
          Protected by hCaptcha · Privacy · Terms
        </p>
      )}

      <p
        className="text-xs text-center mt-6"
        style={{ color: "var(--vertical-muted)" }}
      >
        Don&apos;t have an account?{" "}
        <a
          href="#"
          className="underline underline-offset-4"
          style={{ color: "var(--vertical-accent)" }}
          onClick={(e) => e.preventDefault()}
        >
          Sign up
        </a>
      </p>
    </>
  );
}

interface SiwChromeProps {
  orgDomain: string;
  brandName: string;
  redirectPath: string;
  layoutLabel: string;
}

function ChromeHeader({ orgDomain, layoutLabel }: SiwChromeProps) {
  return (
    <div
      className="px-6 py-4 flex items-center justify-between"
      style={{ borderBottom: "1px solid var(--vertical-border)" }}
    >
      <div className="flex items-center gap-3">
        <OktaMark size={18} tone="muted" />
        <span
          className="text-xs"
          style={{ color: "var(--vertical-muted)" }}
        >
          {orgDomain}
        </span>
      </div>
      <Badge>Hosted Sign-In Widget · {layoutLabel}</Badge>
    </div>
  );
}

function ChromeFooter({
  brandName,
  redirectPath,
}: {
  brandName: string;
  redirectPath: string;
}) {
  return (
    <footer
      className="px-6 py-4 flex items-center justify-between text-xs"
      style={{
        borderTop: "1px solid var(--vertical-border)",
        color: "var(--vertical-muted)",
      }}
    >
      <span>© {brandName}. Identity powered by Okta.</span>
      <span className="font-mono">
        redirect_uri ·{" "}
        <span style={{ color: "var(--vertical-fg)" }}>{redirectPath}</span>
      </span>
    </footer>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-3 my-5"
      style={{ color: "var(--vertical-muted)" }}
    >
      <span
        className="flex-1 h-px"
        style={{ background: "var(--vertical-border)" }}
      />
      <span className="text-[11px] uppercase tracking-widest">{label}</span>
      <span
        className="flex-1 h-px"
        style={{ background: "var(--vertical-border)" }}
      />
    </div>
  );
}

interface SiwBrandProps {
  mark: string;
  name: string;
  shape: "circle" | "square" | "rounded";
  /** Render in inverted colors (light on accent) for hero panels. */
  inverted?: boolean;
  /** Smaller mark for dense corners (e.g., glass header). */
  compact?: boolean;
}

/**
 * Brand mark rendered in the SIW.
 *
 * Reads from the brand catalog (`lib/brands.ts`) so any brand can
 * pair with any vertical. The accent halo always pulls from the
 * active vertical token, which is how the same brand can read
 * "navy + gold" in FinServe and "neon + dark" in IoT without any
 * extra wiring.
 */
function SiwBrandMark({
  mark,
  name,
  shape,
  inverted,
  compact,
}: SiwBrandProps) {
  const radius =
    shape === "circle" ? "999px" : shape === "square" ? "0.25rem" : "0.5rem";
  const size = compact ? 26 : 32;
  const fontSize = compact ? "0.7rem" : "0.75rem";
  const labelSize = compact ? "text-base" : "text-lg";

  const markBg = inverted
    ? "color-mix(in oklab, var(--vertical-bg) 90%, transparent)"
    : "var(--vertical-accent)";
  const markColor = inverted
    ? "var(--vertical-accent)"
    : "var(--vertical-bg)";

  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          background: markBg,
          color: markColor,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          boxShadow: inverted
            ? "0 0 0 4px color-mix(in oklab, var(--vertical-bg) 22%, transparent)"
            : "0 0 0 4px color-mix(in oklab, var(--vertical-accent) 24%, transparent)",
        }}
      >
        {mark}
      </span>
      <span
        className={`font-medium tracking-tight ${labelSize}`}
        style={{ letterSpacing: "-0.01em" }}
      >
        {name}
      </span>
    </div>
  );
}
