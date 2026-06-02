import "server-only";
import { getBrand } from "../brands";
import { buildSignInPageContent, IMAGE_BACKED_LAYOUTS } from "../siw-templates";
import type { SiwLayoutId } from "../siw-layouts";
import { VERTICAL_TOKENS } from "../siw-templates";
import type { VerticalId } from "../verticals";
import type { LiveOrgConfig } from "./config";
import { renderBrandLogoPng } from "./logo";
import { renderSiwBackgroundPng } from "./background";
import { oktaFetch } from "./management";

/**
 * Brand / theme / sign-in-page orchestration over the Management API.
 *
 * Pushes the operator's active vertical + brand + layout to the real
 * Okta org so the hosted Sign-In Widget reflects it on the next
 * authorize redirect.
 *
 * VERIFY at implementation against current Okta Brands API docs:
 *  - theme color field names (`primaryColor` / `secondaryColor`)
 *  - the customized sign-in page path + accepted body fields
 *  - supported `widgetVersion`
 * The shapes below match the documented Identity Engine Brands API.
 */

interface BrandRef {
  id: string;
}
interface ThemeRef {
  id: string;
  primaryColorHex?: string;
  secondaryColorHex?: string;
  signInPageTouchPointVariant?: string;
  endUserDashboardTouchPointVariant?: string;
  errorPageTouchPointVariant?: string;
  emailTemplateTouchPointVariant?: string;
  loadingPageTouchPointVariant?: string;
  [k: string]: unknown;
}

interface SignInPage {
  pageContent?: string;
  widgetVersion?: string;
  widgetCustomizations?: Record<string, unknown>;
  contentSecurityPolicySetting?: Record<string, unknown>;
  [k: string]: unknown;
}

/**
 * The customized sign-in page PUT requires a non-empty widgetCustomizations
 * object. The most reliable way to satisfy the schema is to reuse the org's
 * own object: read the existing customized page, falling back to the default
 * page, falling back to a minimal valid object. We only swap pageContent.
 */
async function resolveSignInBaseline(
  orgId: string,
  cfg: LiveOrgConfig,
  brandId: string,
): Promise<Pick<SignInPage, "widgetVersion" | "widgetCustomizations" | "contentSecurityPolicySetting">> {
  for (const variant of ["customized", "default"] as const) {
    const res = await oktaFetch<SignInPage>(
      orgId,
      cfg,
      "GET",
      `/api/v1/brands/${brandId}/pages/sign-in/${variant}`,
      { summary: `Read ${variant} sign-in page` },
    );
    if (res.ok && res.data?.widgetCustomizations) {
      return {
        widgetVersion: res.data.widgetVersion,
        widgetCustomizations: res.data.widgetCustomizations,
        contentSecurityPolicySetting: res.data.contentSecurityPolicySetting,
      };
    }
  }
  return {
    widgetCustomizations: {
      signInLabel: "Sign In",
      usernameLabel: "Username",
      passwordLabel: "Password",
      showPasswordVisibilityToggle: true,
      showUserIdentifier: true,
      widgetGeneration: "G2",
    },
  };
}

/** Resolves brand + theme ids, honoring env pins or discovering the first of each. */
async function resolveIds(
  orgId: string,
  cfg: LiveOrgConfig,
): Promise<{ brandId: string; themeId: string; theme: ThemeRef }> {
  let brandId = cfg.brandId;
  if (!brandId) {
    const brands = await oktaFetch<BrandRef[]>(orgId, cfg, "GET", "/api/v1/brands", {
      summary: "List brands",
    });
    if (!brands.ok || !Array.isArray(brands.data)) {
      throw new Error(`List brands failed (${brands.status}): ${brands.raw.slice(0, 300)}`);
    }
    brandId = brands.data[0]?.id;
    if (!brandId) throw new Error("No brand found on the org");
  }

  const themes = await oktaFetch<ThemeRef[]>(
    orgId,
    cfg,
    "GET",
    `/api/v1/brands/${brandId}/themes`,
    { summary: "List brand themes" },
  );
  if (!themes.ok || !Array.isArray(themes.data)) {
    throw new Error(`List themes failed (${themes.status}) for brand ${brandId}: ${themes.raw.slice(0, 300)}`);
  }
  const theme = themes.data.find((t) => t.id === cfg.themeId) ?? themes.data[0];
  if (!theme?.id) throw new Error("No theme found for brand");

  return { brandId, themeId: theme.id, theme };
}

export interface PushInput {
  vertical: VerticalId;
  brandId: string;
  layoutId: SiwLayoutId;
  orgDomain: string;
}

export interface PushResult {
  ok: boolean;
  brandId: string;
  themeId: string;
  themeStatus: number;
  pageStatus: number;
  primaryColor: string;
  logoStatus?: number;
  themeError?: string;
  pageError?: string;
  logoError?: string;
  backgroundStatus?: number;
  backgroundImage?: string;
  backgroundError?: string;
}

/**
 * Pushes theme colors + the customized sign-in page in one operation.
 * The theme PUT merges onto the existing theme (Okta requires the full
 * object), changing only the color fields.
 */
export async function pushBranding(orgId: string, cfg: LiveOrgConfig, input: PushInput): Promise<PushResult> {
  const tokens = VERTICAL_TOKENS[input.vertical] ?? VERTICAL_TOKENS.finserve;
  const brand = getBrand(input.brandId);

  const { brandId, themeId, theme } = await resolveIds(orgId, cfg);

  // 1) Theme colors. The PUT only accepts writable fields; sending the full
  // GET object (id, logo, favicon, backgroundImage, _links) is rejected as
  // "not well-formed". The color fields are primaryColorHex/secondaryColorHex
  // (NOT primaryColor/secondaryColor). Contrast hex is recomputed by Okta, so
  // it is omitted. The touchPoint variants are required and preserved from the
  // current theme (defaulting if somehow absent).
  const themeBody: Record<string, unknown> = {
    primaryColorHex: tokens.accent,
    secondaryColorHex: tokens.fg,
    signInPageTouchPointVariant: theme.signInPageTouchPointVariant ?? "OKTA_DEFAULT",
    endUserDashboardTouchPointVariant: theme.endUserDashboardTouchPointVariant ?? "OKTA_DEFAULT",
    errorPageTouchPointVariant: theme.errorPageTouchPointVariant ?? "OKTA_DEFAULT",
    emailTemplateTouchPointVariant: theme.emailTemplateTouchPointVariant ?? "OKTA_DEFAULT",
    loadingPageTouchPointVariant: theme.loadingPageTouchPointVariant ?? "OKTA_DEFAULT",
  };

  const themeRes = await oktaFetch(
    orgId,
    cfg,
    "PUT",
    `/api/v1/brands/${brandId}/themes/${themeId}`,
    {
      body: themeBody,
      summary: `Theme colors updated → primary ${tokens.accent}`,
    },
  );

  // 2) Background image. Image-backed layouts (fullscreen / split-hero / glass)
  // render a generated abstract backdrop. We upload it to the theme's own
  // background-image slot and reference the returned Okta CDN URL in the page
  // CSS — an arbitrary external image URL would be blocked by the hosted
  // page's CSP, but the theme asset is served from a CSP-allowed origin.
  // Uploaded before the page PUT so the URL is available to the template.
  // Best-effort: a background failure falls back to the gradient styling.
  let backgroundStatus: number | undefined;
  let backgroundImage: string | undefined;
  let backgroundError: string | undefined;
  if (IMAGE_BACKED_LAYOUTS.includes(input.layoutId)) {
    try {
      const bgPng = await renderSiwBackgroundPng({ accent: tokens.accent, bg: tokens.bg });
      const form = new FormData();
      form.append("file", new Blob([bgPng], { type: "image/png" }), "background.png");
      const bgRes = await oktaFetch<{ backgroundImage?: string }>(
        orgId,
        cfg,
        "POST",
        `/api/v1/brands/${brandId}/themes/${themeId}/background-image`,
        { body: form, summary: `Theme background uploaded → ${input.layoutId} layout` },
      );
      backgroundStatus = bgRes.status;
      if (bgRes.ok) {
        backgroundImage = bgRes.data?.backgroundImage;
        if (!backgroundImage) {
          const themeRead = await oktaFetch<ThemeRef>(
            orgId,
            cfg,
            "GET",
            `/api/v1/brands/${brandId}/themes/${themeId}`,
            { summary: "Read theme background URL" },
          );
          if (themeRead.ok && typeof themeRead.data?.backgroundImage === "string") {
            backgroundImage = themeRead.data.backgroundImage;
          }
        }
      } else {
        backgroundError = bgRes.raw.slice(0, 600);
      }
    } catch (err) {
      backgroundError = err instanceof Error ? err.message : "background render failed";
    }
  }

  // 3) Customized sign-in page — wraps the widget in the chosen layout.
  const pageContent = buildSignInPageContent({
    layoutId: input.layoutId,
    vertical: input.vertical,
    brand,
    orgDomain: input.orgDomain,
    backgroundImageUrl: backgroundImage,
  });

  const baseline = await resolveSignInBaseline(orgId, cfg, brandId);
  const pageBody = {
    pageContent,
    widgetVersion: baseline.widgetVersion ?? process.env.OKTA_WIDGET_VERSION ?? "^7",
    widgetCustomizations: baseline.widgetCustomizations,
    ...(baseline.contentSecurityPolicySetting
      ? { contentSecurityPolicySetting: baseline.contentSecurityPolicySetting }
      : {}),
  };

  const pageRes = await oktaFetch(
    orgId,
    cfg,
    "PUT",
    `/api/v1/brands/${brandId}/pages/sign-in/customized`,
    {
      body: pageBody,
      summary: `Custom sign-in page published → ${input.layoutId} layout`,
    },
  );

  // 4) Theme logo. The demo brands have no image files, so we render the
  // brand mark (glyph on accent) to a PNG and upload it. Best-effort: a logo
  // failure does not fail the push, since theme + page are the primary
  // deliverable. Logo is a sub-resource, uploaded multipart to its own
  // endpoint — it is not part of the theme JSON, so the theme PUT above
  // never disturbs it.
  let logoStatus: number | undefined;
  let logoError: string | undefined;
  try {
    const logoPng = await renderBrandLogoPng({
      mark: brand.mark,
      accent: tokens.accent,
      accentFg: tokens.accentFg,
      shape: brand.shape ?? "circle",
    });
    const form = new FormData();
    form.append("file", new Blob([logoPng], { type: "image/png" }), "logo.png");
    const logoRes = await oktaFetch(
      orgId,
      cfg,
      "POST",
      `/api/v1/brands/${brandId}/themes/${themeId}/logo`,
      { body: form, summary: `Theme logo uploaded → ${brand.name} mark` },
    );
    logoStatus = logoRes.status;
    logoError = logoRes.ok ? undefined : logoRes.raw.slice(0, 600);
  } catch (err) {
    logoError = err instanceof Error ? err.message : "logo render failed";
  }

  return {
    ok: themeRes.ok && pageRes.ok,
    brandId,
    themeId,
    themeStatus: themeRes.status,
    pageStatus: pageRes.status,
    primaryColor: tokens.accent,
    logoStatus,
    themeError: themeRes.ok ? undefined : themeRes.raw.slice(0, 600),
    pageError: pageRes.ok ? undefined : pageRes.raw.slice(0, 600),
    logoError,
    backgroundStatus,
    backgroundImage,
    backgroundError,
  };
}
