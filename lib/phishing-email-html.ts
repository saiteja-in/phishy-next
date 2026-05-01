export type TemplateVars = Record<string, string>;

export function applyTemplateVars(text: string, vars: TemplateVars): string {
  let out = text;
  for (const [key, value] of Object.entries(vars)) {
    out = out.split(`{{${key}}}`).join(value);
  }
  return out;
}

/** Injects a 1×1 tracking pixel before </body>, or appends if no body tag. */
export function injectOpenPixel(html: string, pixelUrl: string): string {
  const tag = `<img src="${pixelUrl}" width="1" height="1" alt="" style="display:block;border:0;width:1px;height:1px;" />`;
  if (/<\/body\s*>/i.test(html)) {
    return html.replace(/<\/body\s*>/i, `${tag}</body>`);
  }
  return `${html}\n${tag}`;
}

/** Turns relative redirect paths into absolute URLs for mail clients. */
export function resolveLandingUrl(redirectUrl: string | null | undefined, origin: string): string {
  const base = origin.replace(/\/+$/, "");
  const fallback = `${base}/`;
  if (!redirectUrl?.trim()) return fallback;
  const u = redirectUrl.trim();
  if (/^https?:\/\//i.test(u)) return u;
  const path = u.startsWith("/") ? u : `/${u}`;
  return `${base}${path}`;
}
