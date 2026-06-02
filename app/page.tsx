import Link from "next/link";
import { OktaMark } from "@/components/OktaMark";
import { OrgDiscoveryForm } from "@/components/OrgDiscoveryForm";
import { VERTICALS } from "@/lib/verticals";

/**
 * Root entry point — Org Discovery.
 *
 * Mirrors the PRD's "Zero-Prep Multi-Org Support" outcome: any
 * Okta org can be onboarded in under five minutes via discovery,
 * with no Terraform, no manual config, no pre-provisioned demo orgs.
 *
 * In the live build this would probe `/.well-known/okta-organization`
 * and provision the per-org JSON store. The scaffold accepts any
 * org slug and lazily creates an in-memory tenant record.
 */
export default function RootPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="px-8 py-6 flex items-center justify-between">
        <OktaMark size={20} />
        <span className="chip">
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 999,
              background: "var(--vertical-accent)",
            }}
          />
          Universal App / Sales Demo
        </span>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="max-w-2xl w-full text-center mb-10">
          <p className="chip mb-6">Okta CIAM + Workforce demo platform</p>
          <h1
            className="text-5xl md:text-6xl font-medium tracking-tight mb-5"
            style={{ letterSpacing: "-0.025em" }}
          >
            One identity fabric.
            <br />
            <span style={{ color: "var(--vertical-accent)" }}>
              Every application.
            </span>
          </h1>
          <p
            className="text-lg max-w-xl mx-auto"
            style={{ color: "var(--vertical-muted)" }}
          >
            Multi-tenant, multi-protocol, multi-vertical. Pick an Okta org and
            see SSO, embedded login, ITP, SCIM, DPoP, CIBA, FGA, and Universal
            Logout woven across nine sub-apps without leaving this tab.
          </p>
        </div>

        <OrgDiscoveryForm />

        <div className="mt-12 max-w-3xl w-full">
          <p
            className="text-xs uppercase tracking-widest mb-3"
            style={{ color: "var(--vertical-muted)" }}
          >
            Pre-loaded vertical themes
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {VERTICALS.map((v) => (
              <div
                key={v.id}
                className="surface px-3 py-2 flex items-center gap-2"
              >
                <span
                  aria-hidden
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 6,
                    background: v.swatch.accent,
                    border: "1px solid var(--vertical-border)",
                    flex: "none",
                  }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{v.name}</div>
                  <div
                    className="text-[11px] truncate"
                    style={{ color: "var(--vertical-muted)" }}
                  >
                    {v.shellName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer
        className="px-8 py-5 flex items-center justify-between text-xs"
        style={{ color: "var(--vertical-muted)" }}
      >
        <span>
          Demo environment. Mocked auth flows. No external services contacted.
        </span>
        <Link
          href="/acme"
          className="underline underline-offset-4 hover:opacity-80"
        >
          Skip discovery → /acme
        </Link>
      </footer>
    </main>
  );
}
