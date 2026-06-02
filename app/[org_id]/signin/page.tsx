import { redirect } from "next/navigation";
import { HostedSiw } from "@/components/HostedSiw";
import { getTenant } from "@/lib/mock-tenant";
import { isLiveOrg } from "@/lib/okta/config";
import type { SiwLayoutId } from "@/lib/siw-layouts";

/**
 * Simulated `https://{org}.okta.com/login` landing.
 *
 * Real authorize redirect:
 *   /authorize → 302 → /login → POST credentials → /authorize → /callback
 *
 * Mock arc here:
 *   /[org_id]/signin?return_to=/acme
 *     → submit form → AuthProvider.signIn() → router.replace(return_to)
 */
export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ org_id: string }>;
  searchParams: Promise<{
    return_to?: string;
    layout?: SiwLayoutId;
  }>;
}) {
  const { org_id } = await params;
  const sp = await searchParams;

  // Live orgs are authenticated by Okta's real hosted widget, not this
  // simulated page. Bounce them to the real authorize redirect.
  if (isLiveOrg(org_id)) {
    const returnTo = sp.return_to ?? `/${org_id}`;
    redirect(`/${org_id}/login?return_to=${encodeURIComponent(returnTo)}`);
  }

  // Warm the tenant in the in-memory store before the client SIW renders.
  getTenant(org_id);

  const returnTo = sp.return_to ?? `/${org_id}`;

  return <HostedSiw returnTo={returnTo} layoutOverride={sp.layout} />;
}
