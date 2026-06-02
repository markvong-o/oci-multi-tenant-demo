"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OktaMark } from "./OktaMark";
import { useAuth } from "./AuthProvider";
import { useTenant } from "./TenantProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Shared chrome shown on every per-org route. The chrome stays
 * neutral; the demo app surface provides its own vertical-themed
 * region underneath. Header collapses on the simulated SIW so the
 * page reads as the hosted Okta login.
 */
export function TenantHeader() {
  const { tenant } = useTenant();
  const { session, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (pathname.startsWith(`/${tenant.orgId}/signin`)) return null;

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur"
      style={{
        backgroundColor:
          "color-mix(in oklab, var(--vertical-bg) 88%, transparent)",
        borderBottom: "1px solid var(--vertical-border)",
      }}
    >
      <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href={`/${tenant.orgId}/manage`}
            className="flex items-center gap-2"
          >
            <OktaMark size={18} />
          </Link>
          <span
            className="hidden md:inline text-xs"
            style={{ color: "var(--vertical-muted)" }}
          >
            /
          </span>
          <span className="hidden md:inline text-sm font-medium truncate">
            {tenant.displayName}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {session ? (
            <div className="flex items-center gap-2">
              <span
                className="hidden md:inline text-xs"
                style={{ color: "var(--vertical-muted)" }}
              >
                {session.user.email}
              </span>
              <Button
                onClick={() => {
                  signOut();
                  router.push(`/${tenant.orgId}/manage`);
                }}
                variant="ghost"
                size="sm"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <Badge>Anonymous</Badge>
          )}
        </div>
      </div>
    </header>
  );
}
