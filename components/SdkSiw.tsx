"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Customer-built sign-in surfaces backed by @okta/okta-auth-js.
 *
 * These three layouts simulate the alternative delivery track to
 * the hosted Sign-In Widget. The customer owns every pixel of the
 * form; the SDK owns the identity transaction. No redirect to a
 * hosted login page, so the experience can sit anywhere in the
 * product surface.
 *
 * The simulation reuses the same form props and onSubmit handler
 * as the hosted layouts, so swapping layouts on the fly is
 * indistinguishable from real integration code that swaps a
 * <SignInWidget/> for an SDK call.
 */

export interface SdkFormProps {
  appName: string;
  displayName: string;
  protocol: string;
  email: string;
  password: string;
  busy: boolean;
  onEmail: (v: string) => void;
  onPassword: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export interface SdkBrandProps {
  mark: string;
  name: string;
  shape: "circle" | "square" | "rounded";
}

export interface SdkChromeProps {
  orgDomain: string;
  brandName: string;
  redirectPath: string;
}

function shapeToRadius(shape: "circle" | "square" | "rounded") {
  return shape === "circle" ? "999px" : shape === "square" ? "0.25rem" : "0.5rem";
}

/* ============================================================
 * Variant 1 — Embedded inline
 * Single page, customer-rendered inputs, no Okta chrome. The SDK
 * is the thin layer behind the Sign-in button.
 * ----------------------------------------------------------*/
export function SdkInlineLayout({
  form,
  brand,
  chrome,
}: {
  form: SdkFormProps;
  brand: SdkBrandProps;
  chrome: SdkChromeProps;
}) {
  const radius = shapeToRadius(brand.shape);

  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-10"
      style={{ background: "var(--vertical-bg)" }}
    >
      <section className="w-full max-w-[460px]">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              style={{
                width: 28,
                height: 28,
                borderRadius: radius,
                background: "var(--vertical-accent)",
                color: "var(--vertical-bg)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
              }}
            >
              {brand.mark}
            </span>
            <span className="font-medium tracking-tight">{brand.name}</span>
          </div>
          <Badge variant="outline">auth-js · embedded</Badge>
        </div>

        <h1
          className="text-2xl font-medium tracking-tight mb-1"
          style={{ letterSpacing: "-0.01em" }}
        >
          Welcome back
        </h1>
        <p
          className="text-sm mb-6"
          style={{ color: "var(--vertical-muted)" }}
        >
          Sign in to continue to {form.appName}.
        </p>

        <form onSubmit={form.onSubmit} className="space-y-3">
          <div>
            <Label htmlFor="sdk-inline-email" className="mb-1.5 text-xs">
              Work email
            </Label>
            <Input
              id="sdk-inline-email"
              type="email"
              value={form.email}
              autoFocus
              onChange={(e) => form.onEmail(e.target.value)}
              className="py-2.5"
            />
          </div>
          <div>
            <Label htmlFor="sdk-inline-password" className="mb-1.5 text-xs">
              Password
            </Label>
            <Input
              id="sdk-inline-password"
              type="password"
              value={form.password}
              onChange={(e) => form.onPassword(e.target.value)}
              className="py-2.5"
            />
          </div>

          <Button
            type="submit"
            disabled={form.busy}
            variant="accent"
            size="lg"
            className="w-full"
          >
            {form.busy ? "Authenticating..." : "Sign in"}
          </Button>
        </form>

        <pre
          className="mt-6 text-[10px] leading-relaxed font-mono p-3"
          style={{
            color: "var(--vertical-muted)",
            background: "var(--vertical-surface-strong)",
            border: "1px solid var(--vertical-border)",
            borderRadius: "var(--radius-okta-sm)",
            whiteSpace: "pre-wrap",
          }}
        >
          {`// Customer code — auth-js handles the transaction
const tx = await oktaAuth.signInWithCredentials({
  username, password,
});
await oktaAuth.token.getWithRedirect({ sessionToken: tx.sessionToken });`}
        </pre>

        <p
          className="mt-4 text-[11px] text-center"
          style={{ color: "var(--vertical-muted)" }}
        >
          Powered by Okta · {chrome.orgDomain}
        </p>
      </section>
    </div>
  );
}

/* ============================================================
 * Variant 2 — Progressive multi-step
 * Username, password, MFA verification each get a dedicated screen.
 * Walks through the IDX state machine as if the customer wired
 * each leg into a custom design.
 * ----------------------------------------------------------*/
export function SdkSteppedLayout({
  form,
  brand,
  chrome,
}: {
  form: SdkFormProps;
  brand: SdkBrandProps;
  chrome: SdkChromeProps;
}) {
  type Step = 1 | 2 | 3;
  const [step, setStep] = useState<Step>(1);
  const [otp, setOtp] = useState("");
  const radius = shapeToRadius(brand.shape);

  function advance(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) {
      setStep((s) => ((s + 1) as Step));
    } else {
      form.onSubmit(e);
    }
  }

  const labels: Array<{ n: Step; label: string; sdk: string }> = [
    { n: 1, label: "Identify", sdk: "auth.idx.start({ identifier })" },
    { n: 2, label: "Challenge", sdk: "auth.idx.proceed({ credentials })" },
    { n: 3, label: "Verify", sdk: "auth.idx.proceed({ otp })" },
  ];

  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-10"
      style={{ background: "var(--vertical-bg)" }}
    >
      <section className="w-full max-w-[440px]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              style={{
                width: 28,
                height: 28,
                borderRadius: radius,
                background: "var(--vertical-accent)",
                color: "var(--vertical-bg)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
              }}
            >
              {brand.mark}
            </span>
            <span className="font-medium tracking-tight">{brand.name}</span>
          </div>
          <Badge variant="outline">auth-js · IDX</Badge>
        </div>

        {/* Step indicator */}
        <ol
          className="flex items-center justify-between gap-2 mb-7 text-[11px]"
          style={{ color: "var(--vertical-muted)" }}
        >
          {labels.map(({ n, label }) => {
            const done = n < step;
            const active = n === step;
            return (
              <li key={n} className="flex items-center gap-2 flex-1">
                <span
                  aria-hidden
                  className="inline-flex items-center justify-center"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "999px",
                    border: `1px solid ${
                      active || done
                        ? "var(--vertical-accent)"
                        : "var(--vertical-border)"
                    }`,
                    background: done
                      ? "var(--vertical-accent)"
                      : "transparent",
                    color: done
                      ? "var(--vertical-bg)"
                      : active
                        ? "var(--vertical-accent)"
                        : "var(--vertical-muted)",
                    fontWeight: 600,
                    fontSize: "0.7rem",
                  }}
                >
                  {done ? "✓" : n}
                </span>
                <span
                  style={{
                    color: active
                      ? "var(--vertical-fg)"
                      : "var(--vertical-muted)",
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {label}
                </span>
                {n < 3 && (
                  <span
                    aria-hidden
                    className="flex-1 h-px"
                    style={{ background: "var(--vertical-border)" }}
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* Step body */}
        {step === 1 && (
          <form onSubmit={advance} className="space-y-3">
            <h1
              className="text-xl font-medium tracking-tight mb-1"
              style={{ letterSpacing: "-0.01em" }}
            >
              Sign in to {form.appName}
            </h1>
            <p
              className="text-xs mb-3"
              style={{ color: "var(--vertical-muted)" }}
            >
              Enter the email associated with your {brand.name} account.
            </p>
            <div>
              <Label htmlFor="sdk-step-email" className="mb-1.5 text-xs">
                Work email
              </Label>
              <Input
                id="sdk-step-email"
                type="email"
                value={form.email}
                autoFocus
                onChange={(e) => form.onEmail(e.target.value)}
                className="py-2.5"
              />
            </div>
            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
            >
              Continue →
            </Button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={advance} className="space-y-3">
            <h1
              className="text-xl font-medium tracking-tight mb-1"
              style={{ letterSpacing: "-0.01em" }}
            >
              Enter your password
            </h1>
            <div
              className="flex items-center justify-between text-xs px-3 py-2 mb-2"
              style={{
                background: "var(--vertical-surface-strong)",
                border: "1px solid var(--vertical-border)",
                borderRadius: "var(--radius-okta-sm)",
              }}
            >
              <span className="truncate font-mono">{form.email}</span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="underline underline-offset-2"
                style={{ color: "var(--vertical-accent)" }}
              >
                Change
              </button>
            </div>
            <div>
              <Label htmlFor="sdk-step-password" className="mb-1.5 text-xs">
                Password
              </Label>
              <Input
                id="sdk-step-password"
                type="password"
                value={form.password}
                autoFocus
                onChange={(e) => form.onPassword(e.target.value)}
                className="py-2.5"
              />
            </div>
            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
            >
              Continue →
            </Button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={advance} className="space-y-3">
            <h1
              className="text-xl font-medium tracking-tight mb-1"
              style={{ letterSpacing: "-0.01em" }}
            >
              Verify it&apos;s you
            </h1>
            <p
              className="text-xs mb-3"
              style={{ color: "var(--vertical-muted)" }}
            >
              We sent a 6-digit code to{" "}
              <span style={{ color: "var(--vertical-fg)" }}>
                {form.email}
              </span>
              . Enter it below to finish signing in.
            </p>
            <div>
              <Label htmlFor="sdk-step-otp" className="mb-1.5 text-xs">
                Verification code
              </Label>
              <Input
                id="sdk-step-otp"
                inputMode="numeric"
                value={otp}
                autoFocus
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123 456"
                className="py-2.5 text-center font-mono tracking-[0.4em]"
              />
            </div>
            <Button
              type="submit"
              disabled={form.busy}
              variant="accent"
              size="lg"
              className="w-full"
            >
              {form.busy ? "Signing in..." : "Verify and sign in"}
            </Button>
          </form>
        )}

        <pre
          className="mt-6 text-[10px] leading-relaxed font-mono p-3"
          style={{
            color: "var(--vertical-muted)",
            background: "var(--vertical-surface-strong)",
            border: "1px solid var(--vertical-border)",
            borderRadius: "var(--radius-okta-sm)",
            whiteSpace: "pre-wrap",
          }}
        >
          {`// Step ${step} of 3 — IDX state machine
${labels[step - 1].sdk}`}
        </pre>

        <p
          className="mt-4 text-[11px] text-center"
          style={{ color: "var(--vertical-muted)" }}
        >
          Powered by Okta · {chrome.orgDomain}
        </p>
      </section>
    </div>
  );
}

/* ============================================================
 * Variant 3 — Passkey-led (passwordless)
 * Primary CTA is a passkey/WebAuthn ceremony. Email magic link
 * sits underneath as the fallback. No password input at all.
 * ----------------------------------------------------------*/
export function SdkPasskeyLayout({
  form,
  brand,
  chrome,
}: {
  form: SdkFormProps;
  brand: SdkBrandProps;
  chrome: SdkChromeProps;
}) {
  const [prompting, setPrompting] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const radius = shapeToRadius(brand.shape);

  function startPasskey() {
    setPrompting(true);
    // Simulate the WebAuthn ceremony, then sign in.
    window.setTimeout(() => {
      setPrompting(false);
      const synthetic = {
        preventDefault: () => undefined,
      } as unknown as React.FormEvent;
      form.onSubmit(synthetic);
    }, 1400);
  }

  function sendMagic(e: React.FormEvent) {
    e.preventDefault();
    setMagicSent(true);
    // Simulate the click-through after the polling completes.
    window.setTimeout(() => {
      const synthetic = {
        preventDefault: () => undefined,
      } as unknown as React.FormEvent;
      form.onSubmit(synthetic);
    }, 2000);
  }

  return (
    <div
      className="flex-1 flex items-center justify-center px-4 py-10 relative"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, color-mix(in oklab, var(--vertical-accent) 28%, var(--vertical-bg)) 0%, var(--vertical-bg) 60%)",
      }}
    >
      <section
        className="w-full max-w-[420px] p-8 relative"
        style={{
          background: "var(--vertical-surface)",
          border: "1px solid var(--vertical-border)",
          borderRadius: "var(--radius-okta-md)",
          boxShadow:
            "0 30px 60px -20px color-mix(in oklab, black 35%, transparent)",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              style={{
                width: 28,
                height: 28,
                borderRadius: radius,
                background: "var(--vertical-accent)",
                color: "var(--vertical-bg)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
              }}
            >
              {brand.mark}
            </span>
            <span className="font-medium tracking-tight">{brand.name}</span>
          </div>
          <Badge variant="outline">auth-js · WebAuthn</Badge>
        </div>

        <h1
          className="text-2xl font-medium tracking-tight mb-1 text-center"
          style={{ letterSpacing: "-0.01em" }}
        >
          Sign in without a password
        </h1>
        <p
          className="text-sm mb-7 text-center"
          style={{ color: "var(--vertical-muted)" }}
        >
          Use your device passkey or get a one-time link by email.
        </p>

        <Button
          type="button"
          onClick={startPasskey}
          disabled={prompting || form.busy}
          variant="accent"
          size="lg"
          className="w-full mb-3"
        >
          <FingerprintIcon />
          {prompting ? "Verifying passkey..." : "Continue with passkey"}
        </Button>

        <div
          className="flex items-center gap-3 my-5"
          style={{ color: "var(--vertical-muted)" }}
        >
          <span
            className="flex-1 h-px"
            style={{ background: "var(--vertical-border)" }}
          />
          <span className="text-[10px] uppercase tracking-widest">or</span>
          <span
            className="flex-1 h-px"
            style={{ background: "var(--vertical-border)" }}
          />
        </div>

        {magicSent ? (
          <div
            className="text-center text-sm p-4"
            style={{
              background: "var(--vertical-surface-strong)",
              border: "1px dashed var(--vertical-border)",
              borderRadius: "var(--radius-okta-sm)",
            }}
          >
            <div
              className="mb-1"
              style={{ color: "var(--vertical-accent)" }}
            >
              Magic link sent
            </div>
            <p
              className="text-xs"
              style={{ color: "var(--vertical-muted)" }}
            >
              Check {form.email} and click the link to finish signing in.
              Polling every 2s.
            </p>
          </div>
        ) : (
          <form onSubmit={sendMagic} className="space-y-3">
            <div>
              <Label htmlFor="sdk-passkey-email" className="mb-1.5 text-xs">
                Work email
              </Label>
              <Input
                id="sdk-passkey-email"
                type="email"
                value={form.email}
                onChange={(e) => form.onEmail(e.target.value)}
                className="py-2.5"
              />
            </div>
            <Button
              type="submit"
              variant="ghost"
              size="default"
              className="w-full"
            >
              Email me a sign-in link →
            </Button>
          </form>
        )}

        <pre
          className="mt-6 text-[10px] leading-relaxed font-mono p-3"
          style={{
            color: "var(--vertical-muted)",
            background: "var(--vertical-surface-strong)",
            border: "1px solid var(--vertical-border)",
            borderRadius: "var(--radius-okta-sm)",
            whiteSpace: "pre-wrap",
          }}
        >
          {`// Passwordless via auth-js
await oktaAuth.webauthn.startAssertion();
// or fallback magic link
await oktaAuth.idx.start({ identifier, authenticator: "email" });`}
        </pre>

        <p
          className="mt-4 text-[11px] text-center"
          style={{ color: "var(--vertical-muted)" }}
        >
          Powered by Okta · {chrome.orgDomain}
        </p>
      </section>

      {prompting && <PasskeyPromptOverlay brandName={brand.name} />}
    </div>
  );
}

/**
 * Mock OS-level WebAuthn prompt. Pure visual scaffolding — the real
 * SDK call hands off to the browser/OS authenticator. The overlay
 * exists so the audience can watch the ceremony rather than
 * wonder what just happened after they clicked the button.
 */
function PasskeyPromptOverlay({ brandName }: { brandName: string }) {
  return (
    <div
      role="dialog"
      aria-modal
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0, 0, 0, 0.45)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="max-w-sm w-full mx-4 p-6 text-center"
        style={{
          background: "var(--vertical-surface-strong)",
          border: "1px solid var(--vertical-border)",
          borderRadius: "var(--radius-okta-md)",
          boxShadow:
            "0 30px 60px -20px color-mix(in oklab, black 60%, transparent)",
        }}
      >
        <div
          aria-hidden
          className="mx-auto mb-4 inline-flex items-center justify-center"
          style={{
            width: 64,
            height: 64,
            borderRadius: "999px",
            background: "color-mix(in oklab, var(--vertical-accent) 20%, transparent)",
            color: "var(--vertical-accent)",
          }}
        >
          <FingerprintIcon size={28} />
        </div>
        <p
          className="text-[10px] uppercase tracking-widest mb-1"
          style={{ color: "var(--vertical-muted)" }}
        >
          Touch ID required
        </p>
        <h3 className="text-base font-medium mb-1">
          Use your passkey to sign in
        </h3>
        <p
          className="text-xs"
          style={{ color: "var(--vertical-muted)" }}
        >
          {brandName} wants to verify your identity using a passkey
          stored on this device.
        </p>
      </div>
    </div>
  );
}

/**
 * Inline fingerprint glyph. Kept local so the SDK variants don't
 * pull in lucide-react just for one icon shape.
 */
function FingerprintIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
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
      <path d="M19 13a7 7 0 0 0-1-7" />
      <path d="M19 17c-1 1-2 2-3 3" />
      <path d="M5 17c1 1 2 2 3 3" />
    </svg>
  );
}
