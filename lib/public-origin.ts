/**
 * Base URL for tracking pixels/links in outbound mail.
 * Set NEXT_PUBLIC_APP_URL in prod (e.g. https://app.example.com).
 */
export function getPublicOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`;
  return "http://localhost:3000";
}

export function absoluteUrl(path: string): string {
  const origin = getPublicOrigin();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${p}`;
}
