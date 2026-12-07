/**
 * Öffentliche App-Basis-URL (ohne trailing slash).
 * Preferiert NEXT_PUBLIC_APP_URL, sonst Request-Origin.
 */
export function resolveAppOrigin(requestOrigin?: string | null): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  if (requestOrigin) return requestOrigin.replace(/\/+$/, "");
  return "";
}

export function buildLoginUrl(
  bookingNumber: string,
  requestOrigin?: string | null,
): string {
  const origin = resolveAppOrigin(requestOrigin);
  const path = `/login?booking=${encodeURIComponent(bookingNumber)}`;
  return origin ? `${origin}${path}` : path;
}
