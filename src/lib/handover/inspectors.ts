/** Feste Prüfer-Namen für Übergabe-/Rücknahmeprotokoll (Kopfdaten). */
export const PROTOCOL_INSPECTORS = [
  { name: "Frank", email: "verwaltung@carwo.de" },
  { name: "Steffen", email: "werkstatt@carwo.de" },
  { name: "Andreas", email: "werkstatt2@carwo.de" },
  { name: "Rico", email: "miet@carwo.de" },
] as const;

export type ProtocolInspectorName =
  (typeof PROTOCOL_INSPECTORS)[number]["name"];

export function isProtocolInspectorName(
  value: string,
): value is ProtocolInspectorName {
  return PROTOCOL_INSPECTORS.some((row) => row.name === value);
}

/** Prüfer-Name zur Session-E-Mail, sonst null. */
export function inspectorNameForEmail(
  email: string | null | undefined,
): ProtocolInspectorName | null {
  const normalized = (email ?? "").trim().toLowerCase();
  if (!normalized) return null;
  return (
    PROTOCOL_INSPECTORS.find((row) => row.email === normalized)?.name ?? null
  );
}
