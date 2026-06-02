import { notFound } from "next/navigation";
import { ApiActivityPanel } from "@/components/ApiActivityPanel";
import { AuthProvider } from "@/components/AuthProvider";
import { TenantHeader } from "@/components/TenantHeader";
import { TenantProvider } from "@/components/TenantProvider";
import { getTenant } from "@/lib/mock-tenant";

/**
 * Per-org layout. Resolves the tenant record from the URL
 * segment, hydrates the client TenantProvider, and renders
 * the shared chrome + observability drawer that every route
 * inside `/:org_id` inherits.
 */
export default async function OrgLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ org_id: string }>;
}) {
  const { org_id } = await params;
  if (!org_id) notFound();
  const tenant = getTenant(org_id);

  return (
    <TenantProvider initial={tenant}>
      <AuthProvider orgId={tenant.orgId} isLive={!!tenant.live}>
        <div className="min-h-screen flex flex-col">
          <TenantHeader />
          <div className="flex-1">{children}</div>
          <ApiActivityPanel />
        </div>
      </AuthProvider>
    </TenantProvider>
  );
}
