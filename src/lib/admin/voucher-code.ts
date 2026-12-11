/** Zufälliger Gutscheincode, z. B. CARWO-G-A7K2M9 */
export function generateVoucherCode(existing: Iterable<string> = []): string {
  const taken = new Set(
    Array.from(existing, (code) => code.trim().toUpperCase()),
  );
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const body = randomBody(6);
    const code = `CARWO-G-${body}`;
    if (!taken.has(code)) return code;
  }
  return `CARWO-G-${randomBody(8)}`;
}

function randomBody(length: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]!;
  }
  return out;
}
