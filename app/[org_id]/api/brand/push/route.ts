import { NextResponse, type NextRequest } from "next/server";
import { getLiveOrgConfig, hasM2M, isLiveOrg } from "@/lib/okta/config";
import { pushBranding } from "@/lib/okta/brand";
import type { SiwLayoutId } from "@/lib/siw-layouts";
import type { VerticalId } from "@/lib/verticals";

interface PushBody {
  vertical: VerticalId;
  brandId: string;
  layoutId: SiwLayoutId;
}

const HOSTED_LAYOUTS: SiwLayoutId[] = ["default", "minimal", "split-hero", "glass", "fullscreen", "branded"];

/**
 * POST /[org_id]/api/brand/push — push the operator's active vertical +
 * brand + layout to the real Okta org via the Management API. Updates
 * the brand theme colors and publishes the customized hosted sign-in
 * page so the next authorize redirect reflects it live.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ org_id: string }> }) {
  const { org_id } = await ctx.params;
  const cfg = getLiveOrgConfig();

  if (!cfg || !isLiveOrg(org_id)) {
    return NextResponse.json({ ok: false, error: "Not a live org. Branding push is disabled for mock orgs." }, { status: 400 });
  }
  if (!hasM2M(cfg)) {
    return NextResponse.json({ ok: false, error: "Management API (M2M) credentials are not configured." }, { status: 400 });
  }

  let body: PushBody;
  try {
    body = (await req.json()) as PushBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.vertical || !body.brandId || !body.layoutId) {
    return NextResponse.json({ ok: false, error: "Missing vertical, brandId, or layoutId." }, { status: 400 });
  }
  if (!HOSTED_LAYOUTS.includes(body.layoutId)) {
    return NextResponse.json(
      { ok: false, error: `Layout "${body.layoutId}" is not a hosted layout. Only hosted layouts can be pushed.` },
      { status: 400 },
    );
  }

  const orgDomain = new URL(cfg.orgUrl).host;

  try {
    const result = await pushBranding(org_id, cfg, {
      vertical: body.vertical,
      brandId: body.brandId,
      layoutId: body.layoutId,
      orgDomain,
    });
    return NextResponse.json(result, { status: result.ok ? 200 : 502 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Branding push failed.";
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
