import { NextResponse, type NextRequest } from "next/server";
import { isLiveOrg } from "@/lib/okta/config";
import { getActivity } from "@/lib/okta/activity";

/**
 * GET /[org_id]/api/activity — real Okta API traffic for the live org
 * (token acquisition, code exchange, brand PUTs). The API Activity
 * panel fetches this for the live org; mock orgs keep their canned
 * entries from mockApiActivity().
 */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ org_id: string }> }) {
  const { org_id } = await ctx.params;

  if (!isLiveOrg(org_id)) {
    return NextResponse.json({ live: false, entries: [] });
  }

  return NextResponse.json({ live: true, entries: getActivity(org_id) });
}
