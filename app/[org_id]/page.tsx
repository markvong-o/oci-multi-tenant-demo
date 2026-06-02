import { redirect } from "next/navigation";

/**
 * Org root.
 *
 * The demo's surface is the Manage console (Experience controls drive the
 * real hosted Sign-In Widget), so the org root forwards straight there.
 * Every inbound link — org discovery, header logo, login/logout returnTo —
 * resolves here and lands on the console. The legacy demo-app shell
 * (AuthGate + DemoAppShell) is retained in the tree but is no longer routed.
 */
export default async function AppPage({
  params,
}: {
  params: Promise<{ org_id: string }>;
}) {
  const { org_id } = await params;
  redirect(`/${org_id}/manage`);
}
