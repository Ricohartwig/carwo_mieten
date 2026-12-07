const COOKIE_NAME = "carwo_renter_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 Tage (über typische Mietdauer)

export { COOKIE_NAME as RENTER_SESSION_COOKIE };

export type RenterSessionPayload = {
  role: "renter";
  bookingId: string;
  bookingNumber: string;
  exp: number;
};

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET ist nicht gesetzt.");
  }
  return secret;
}

function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < view.length; i += 1) {
    binary += String.fromCharCode(view[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(signature);
}

async function verifySignature(
  payload: string,
  signature: string,
  secret: string,
): Promise<boolean> {
  try {
    const key = await importHmacKey(secret);
    const signatureBytes = fromBase64Url(signature);
    const signatureBuffer = signatureBytes.buffer.slice(
      signatureBytes.byteOffset,
      signatureBytes.byteOffset + signatureBytes.byteLength,
    ) as ArrayBuffer;
    return crypto.subtle.verify(
      "HMAC",
      key,
      signatureBuffer,
      new TextEncoder().encode(payload),
    );
  } catch {
    return false;
  }
}

export async function createRenterSessionToken(
  bookingId: string,
  bookingNumber: string,
  now = Date.now(),
): Promise<string> {
  const secret = getSessionSecret();
  const payloadObj: RenterSessionPayload = {
    role: "renter",
    bookingId,
    bookingNumber,
    exp: now + SESSION_TTL_MS,
  };
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify(payloadObj)));
  const signature = await signPayload(payload, secret);
  return `${payload}.${signature}`;
}

export async function verifyRenterSessionToken(
  token: string | undefined | null,
): Promise<RenterSessionPayload | null> {
  if (!token) return null;
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const valid = await verifySignature(payload, signature, secret);
  if (!valid) return null;

  try {
    const json = new TextDecoder().decode(fromBase64Url(payload));
    const data = JSON.parse(json) as Partial<RenterSessionPayload>;
    if (data.role !== "renter") return null;
    if (typeof data.bookingId !== "string" || !data.bookingId) return null;
    if (typeof data.bookingNumber !== "string" || !data.bookingNumber) return null;
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return {
      role: "renter",
      bookingId: data.bookingId,
      bookingNumber: data.bookingNumber,
      exp: data.exp,
    };
  } catch {
    return null;
  }
}

export function renterSessionCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

/** Normalisiert Buchungsnr. / Freischaltcode für Vergleich. */
export function normalizeRenterCredential(value: string): string {
  return value.trim().toUpperCase();
}
