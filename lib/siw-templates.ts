import type { Brand } from "./brands";
import type { SiwLayoutId } from "./siw-layouts";
import type { VerticalId } from "./verticals";

/**
 * Custom Sign-In Page template generators for the Okta-hosted widget.
 *
 * Okta Identity Engine's customized sign-in page accepts a full HTML
 * document (`pageContent`) that must honor a specific contract:
 *   - `{{{SignInWidgetResources}}}` in <head> — loads the widget JS/CSS.
 *   - a `<div id="okta-login-container"></div>` mount point.
 *   - `{{{OktaUtil}}}` — injects the per-request widget config + helpers.
 *   - a bootstrap script: `new OktaSignIn(OktaUtil.getSignInWidgetConfig())`
 *     `.renderEl({ el: '#okta-login-container' }, OktaUtil.completeLogin, ...)`.
 * Inline <style>/<script> carry `nonce="{{{nonceValue}}}"` so they survive
 * the page's Content Security Policy.
 *
 * (The Classic Engine `{{{SignInWidget}}}` single-placeholder form does
 * NOT render a widget on IE — it stores fine but injects nothing.)
 *
 * We cannot re-render the widget's internals from here; the widget's own
 * colors come from the Brand theme. What these templates own is the page
 * *around* the widget: background, layout, side panels, brand chrome —
 * the "default / split-hero / glass / branded" experiences, on the real
 * hosted page.
 *
 * Only the 6 hosted layouts are supported; the 3 embedded "sdk" layouts
 * are a different (non-hosted) delivery track and are out of scope.
 */

export interface SignInPageTokens {
  bg: string;
  fg: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  accent: string;
  accentFg: string;
  muted: string;
}

/** Full vertical token sets — mirror of the `[data-vertical]` blocks in app/globals.css. */
export const VERTICAL_TOKENS: Record<VerticalId, SignInPageTokens> = {
  finserve: { bg: "#fbfbfa", fg: "#00033e", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#00033e", accentFg: "#fbfbfa", muted: "rgba(0,3,62,0.55)" },
  healthcare: { bg: "#fbfbfa", fg: "#00033e", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#0131ff", accentFg: "#ffffff", muted: "rgba(0,3,62,0.55)" },
  saas: { bg: "#fbfbfa", fg: "#000000", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#9921fe", accentFg: "#ffffff", muted: "rgba(0,0,0,0.55)" },
  consumer: { bg: "#fbfbfa", fg: "#000000", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#ff6217", accentFg: "#ffffff", muted: "rgba(0,0,0,0.55)" },
  airlines: { bg: "#fbfbfa", fg: "#00033e", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#001fa5", accentFg: "#ffffff", muted: "rgba(0,3,62,0.55)" },
  retail: { bg: "#fbfbfa", fg: "#000000", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#ff9665", accentFg: "#00033e", muted: "rgba(0,0,0,0.55)" },
  loyalty: { bg: "#fbfbfa", fg: "#00033e", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#bc6dff", accentFg: "#00033e", muted: "rgba(0,3,62,0.55)" },
  iot: { bg: "#fbfbfa", fg: "#00033e", surface: "#ffffff", surfaceStrong: "#ece8e4", border: "#e0dad2", accent: "#7398ff", accentFg: "#00033e", muted: "rgba(0,3,62,0.55)" },
};

export interface BuildPageInput {
  layoutId: SiwLayoutId;
  vertical: VerticalId;
  brand: Pick<Brand, "name" | "mark" | "shape">;
  orgDomain: string;
  /**
   * Okta CDN URL of the generated theme background image. Present only for
   * image-backed layouts (fullscreen / split-hero / glass) and only after the
   * asset has been uploaded to the theme. Referencing the theme's own CDN
   * asset keeps the image within the hosted page's CSP.
   */
  backgroundImageUrl?: string;
}

/** Layouts that render a generated background image behind the widget. */
export const IMAGE_BACKED_LAYOUTS: readonly SiwLayoutId[] = ["fullscreen", "split-hero", "glass"];

/** The widget mount point. Okta renders the real widget into this div. */
const WIDGET = '<div id="okta-login-container"></div>';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** CSS shared by every layout: resets, token vars, and widget recoloring. */
function baseCss(t: SignInPageTokens): string {
  return `
:root{--bg:${t.bg};--fg:${t.fg};--surface:${t.surface};--surface-strong:${t.surfaceStrong};--border:${t.border};--accent:${t.accent};--accent-fg:${t.accentFg};--muted:${t.muted};}
*{box-sizing:border-box;}
html,body{margin:0;padding:0;min-height:100vh;font-family:"Aeonik","DM Sans",ui-sans-serif,system-ui,-apple-system,sans-serif;color:var(--fg);}
/* Nudge the hosted widget to read on-brand. The widget's primary
   button color is driven by the Brand theme; these overrides handle
   the container so it sits cleanly inside our page chrome. */
#okta-sign-in.auth-container{box-shadow:none;border:1px solid var(--border);border-radius:12px;background:var(--surface);}
#okta-sign-in.auth-container .okta-sign-in-header{border-color:var(--border);}
.brand-row{display:flex;align-items:center;gap:.6rem;justify-content:center;}
.brand-name{font-weight:600;font-size:1.1rem;letter-spacing:-0.01em;}
.org-domain{font-size:.72rem;color:var(--muted);}
`;
}

/**
 * Per-layout page CSS + body wrapper around the widget placeholder.
 *
 * The widget renders its own logo (the uploaded Brand theme logo) and its
 * own card, so these wrappers deliberately draw neither — they own only
 * the page background, layout, and surrounding text chrome. Drawing a
 * brand mark or a bordered card here would duplicate what the widget
 * already shows.
 */
function layoutBody(input: BuildPageInput, t: SignInPageTokens): { css: string; body: string } {
  const name = escapeHtml(input.brand.name);
  const domain = escapeHtml(input.orgDomain);
  const bg = input.backgroundImageUrl ? `url("${input.backgroundImageUrl}")` : null;

  switch (input.layoutId) {
    case "minimal":
      return {
        css: `body{display:flex;align-items:center;justify-content:center;background:var(--bg);}
.wrap{width:100%;max-width:420px;padding:2rem 1.5rem;}`,
        body: `<div class="wrap">${WIDGET}</div>`,
      };

    case "split-hero":
      return {
        css: `body{display:grid;grid-template-columns:1fr 1fr;min-height:100vh;background:var(--bg);}
.hero{position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:2.5rem;color:#ffffff;background:${
          bg
            ? `linear-gradient(135deg,color-mix(in oklab,var(--accent) 72%,transparent) 0%,color-mix(in oklab,var(--accent) 38%,transparent) 100%),${bg} center/cover no-repeat`
            : `linear-gradient(135deg,var(--accent) 0%,color-mix(in oklab,var(--accent) 55%,var(--bg)) 100%)`
        };}
.hero .brand-name{font-size:1.1rem;font-weight:600;}
.hero h2{font-size:1.9rem;line-height:1.15;letter-spacing:-0.02em;font-weight:500;margin:.5rem 0 0;}
.hero p{font-size:.9rem;opacity:.85;margin-top:.75rem;max-width:34ch;}
.form-side{display:flex;align-items:center;justify-content:center;padding:2.5rem 1.5rem;}
.form-side .inner{width:100%;max-width:400px;}
@media(max-width:880px){body{grid-template-columns:1fr;}.hero{display:none;}}`,
        body: `<aside class="hero"><div class="org-domain" style="color:rgba(255,255,255,.8)">${domain}</div><div><div class="brand-name">${name}</div><h2>One identity surface across every brand and vertical.</h2><p>Reduces the operational cost of running per-brand login stacks while keeping go-to-market timelines short.</p></div><div class="org-domain" style="color:rgba(255,255,255,.7)">Hosted Sign-In Widget · split-hero</div></aside><div class="form-side"><div class="inner">${WIDGET}</div></div>`,
      };

    case "glass":
      return {
        css: `body{display:flex;align-items:center;justify-content:center;background:${
          bg
            ? `linear-gradient(180deg,rgba(5,6,15,.35),rgba(5,6,15,.6)),${bg} center/cover no-repeat fixed`
            : `linear-gradient(140deg,color-mix(in oklab,var(--accent) 65%,var(--bg)) 0%,var(--bg) 55%,color-mix(in oklab,var(--accent) 35%,var(--bg)) 100%)`
        };}
.glass{width:100%;max-width:440px;}
.glass .brand-row{justify-content:flex-end;margin-bottom:1rem;}${
          bg
            ? `
.glass .org-domain{color:rgba(255,255,255,.85);}
#okta-sign-in.auth-container{background:color-mix(in oklab,var(--surface) 72%,transparent);backdrop-filter:blur(18px) saturate(1.15);-webkit-backdrop-filter:blur(18px) saturate(1.15);border:1px solid color-mix(in oklab,#ffffff 45%,transparent);box-shadow:0 24px 60px -20px rgba(5,6,15,.55);}`
            : ""
        }`,
        body: `<div class="glass"><div class="brand-row"><span class="org-domain">${domain}</span></div>${WIDGET}</div>`,
      };

    case "fullscreen":
      return {
        css: `body{display:flex;align-items:center;justify-content:center;background:${
          bg
            ? `linear-gradient(180deg,rgba(5,6,15,.25),rgba(5,6,15,.55)),${bg} center/cover no-repeat fixed`
            : `radial-gradient(at 25% 20%,color-mix(in oklab,var(--accent) 70%,var(--bg)) 0%,transparent 45%),radial-gradient(at 80% 90%,color-mix(in oklab,var(--accent) 50%,var(--bg)) 0%,transparent 50%),var(--bg)`
        };}
.card{width:100%;max-width:420px;}`,
        body: `<div class="card">${WIDGET}</div>`,
      };

    case "branded":
      return {
        css: `body{background:var(--bg);}
.head{padding:2.5rem 1.5rem;text-align:center;background:var(--surface);border-bottom:1px solid var(--border);}
.head h1{font-size:1.6rem;letter-spacing:-0.02em;font-weight:500;margin:0 0 .25rem;}
.head .org-domain{margin:0;}
.body-wrap{display:flex;justify-content:center;padding:2.5rem 1.5rem;}
.body-wrap .inner{width:100%;max-width:420px;}`,
        body: `<header class="head"><h1>${name}</h1><p class="org-domain">Sign in to continue · ${domain}</p></header><div class="body-wrap"><div class="inner">${WIDGET}</div></div>`,
      };

    case "default":
    default:
      return {
        css: `body{display:flex;flex-direction:column;min-height:100vh;background:var(--bg);}
.topbar{padding:1rem 1.5rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.6rem;}
.main{flex:1;display:flex;align-items:center;justify-content:center;padding:2.5rem 1rem;}
.card{width:100%;max-width:420px;}
.foot{padding:1rem 1.5rem;border-top:1px solid var(--border);font-size:.72rem;color:var(--muted);text-align:center;}`,
        body: `<div class="topbar"><span class="org-domain">${domain}</span></div><div class="main"><div class="card">${WIDGET}</div></div><footer class="foot">© ${name}. Identity powered by Okta.</footer>`,
      };
  }
}

/** Builds the full `pageContent` HTML document for a hosted layout. */
export function buildSignInPageContent(input: BuildPageInput): string {
  const t = VERTICAL_TOKENS[input.vertical] ?? VERTICAL_TOKENS.finserve;
  const { css, body } = layoutBody(input, t);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sign in · ${escapeHtml(input.brand.name)}</title>
{{{SignInWidgetResources}}}
<style nonce="{{{nonceValue}}}">${baseCss(t)}${css}</style>
</head>
<body>
${body}
{{{OktaUtil}}}
<script type="text/javascript" nonce="{{{nonceValue}}}">
var config = OktaUtil.getSignInWidgetConfig();
var oktaSignIn = new OktaSignIn(config);
oktaSignIn.renderEl(
  { el: '#okta-login-container' },
  OktaUtil.completeLogin,
  function (error) { console.log(error.message, error); }
);
</script>
</body>
</html>`;
}
