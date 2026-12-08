const SKIP_FIRST_WORDS = new Set(["FAMILIE", "FAMILY", "HERR", "FRAU", "MR", "MRS", "MS"]);

/**
 * Extrahiert den Namensanteil für den Empfehlungscode
 * (erstes Wort; bei „Familie …“ das zweite Wort).
 */
export function extractReferralNamePart(customerName: string): string {
  const words = customerName
    .trim()
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (words.length === 0) return "FREUND";

  const first = words[0]!;
  const firstNormalized = stripDiacritics(first).toUpperCase();
  if (SKIP_FIRST_WORDS.has(firstNormalized) && words[1]) {
    return words[1]!;
  }
  return first;
}

function stripDiacritics(value: string): string {
  return value
    .replace(/ä/gi, (m) => (m === m.toUpperCase() ? "AE" : "ae"))
    .replace(/ö/gi, (m) => (m === m.toUpperCase() ? "OE" : "oe"))
    .replace(/ü/gi, (m) => (m === m.toUpperCase() ? "UE" : "ue"))
    .replace(/ß/g, "SS")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Basis-Code ohne Kollisionszähler, z. B. Max Mustermann → CARWO-MAX50.
 */
export function buildBaseReferralCode(customerName: string): string {
  const raw = extractReferralNamePart(customerName);
  const cleaned = stripDiacritics(raw)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 10);

  const namePart = cleaned || "FREUND";
  return `CARWO-${namePart}50`;
}

/**
 * Erzeugt einen eindeutigen Empfehlungscode.
 * Bei Kollision: CARWO-MAX50-2, CARWO-MAX50-3, …
 */
export function generateReferralCode(
  customerName: string,
  existingCodes: Iterable<string> = [],
): string {
  const taken = new Set(
    Array.from(existingCodes, (code) => code.trim().toUpperCase()),
  );
  const base = buildBaseReferralCode(customerName);

  if (!taken.has(base)) return base;

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function buildWhatsAppReferralText(code: string): string {
  return `Hey! Wir waren gerade mit einem Camper von CarWo Dresden unterwegs – mega Service! Mit meinem Code ${code} bekommst du 50 € Rabatt auf deine Buchung unter https://carwo.de`;
}

export function buildWhatsAppReferralUrl(code: string): string {
  return `https://wa.me/?text=${encodeURIComponent(buildWhatsAppReferralText(code))}`;
}
