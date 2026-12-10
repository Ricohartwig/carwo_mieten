export function formatIban(raw: string): string {
  const compact = raw.replace(/\s+/g, "").toUpperCase();
  return compact.replace(/(.{4})/g, "$1 ").trim();
}

/** Modulo-97 IBAN-Prüfung (ohne Länderregeln). */
export function isValidIban(raw: string): boolean {
  const iban = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  const expanded = rearranged.replace(/[A-Z]/g, (ch) =>
    String(ch.charCodeAt(0) - 55),
  );
  let remainder = 0;
  for (const digit of expanded) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}

export function extraKm(
  returnOdometer: number | null | undefined,
  kmFreeUntil: number | null | undefined,
): number | null {
  if (
    returnOdometer == null ||
    kmFreeUntil == null ||
    Number.isNaN(returnOdometer) ||
    Number.isNaN(kmFreeUntil)
  ) {
    return null;
  }
  return Math.max(0, returnOdometer - kmFreeUntil);
}
