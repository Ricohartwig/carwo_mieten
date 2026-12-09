/** Default-Allowlist für Embed (muss mit rental_settings.embed_allowed_origins übereinstimmen). */
export const DEFAULT_EMBED_ALLOWED_ORIGINS = [
  "https://carwo.de",
  "https://www.carwo.de",
] as const;

export function parseEmbedAllowedOrigins(
  raw?: string | null,
): string[] {
  const source =
    raw?.trim() ||
    process.env.EMBED_ALLOWED_ORIGINS?.trim() ||
    DEFAULT_EMBED_ALLOWED_ORIGINS.join(",");

  const origins = source
    .split(/[\s,]+/)
    .map((value) => value.trim().replace(/\/$/, ""))
    .filter(Boolean);

  return origins.length > 0 ? [...new Set(origins)] : [...DEFAULT_EMBED_ALLOWED_ORIGINS];
}

export function isOriginAllowed(
  origin: string | null | undefined,
  allowed: string[],
): boolean {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/$/, "");
  return allowed.some((entry) => entry === normalized);
}

/** CSP frame-ancestors Wert inkl. 'self'. */
export function frameAncestorsHeaderValue(allowed: string[]): string {
  return ["'self'", ...allowed].join(" ");
}
