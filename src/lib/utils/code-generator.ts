/** Großbuchstaben + Ziffern ohne verwechselbare Zeichen: 0, O, 1, I, L */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/**
 * Generiert einen 6-stelligen Freischaltcode (Klartext für Admin/Druck).
 */
export function generateAccessCode(length = 6): string {
  if (length < 1) {
    throw new Error("Code-Länge muss mindestens 1 sein.");
  }

  const bytes = new Uint8Array(length);

  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length];
  }
  return code;
}

export function isValidAccessCodeFormat(code: string): boolean {
  return /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(code.trim().toUpperCase());
}
