/** Öffentliche CarWo-Notrufnummer aus Env (E.164 oder national). */
export function getCarwoPhone(): string | null {
  const value = process.env.NEXT_PUBLIC_CARWO_PHONE?.trim();
  return value || null;
}

/** tel: / sms: / wa.me taugliche Nummer (nur Ziffern und führendes +). */
export function normalizePhoneForLinks(phone: string): string {
  const trimmed = phone.trim();
  const plus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  return plus ? `+${digits}` : digits;
}

export const CARWO_ADDRESS = {
  line1: "Am Galgenberg 46",
  line2: "01257 Dresden",
  full: "Am Galgenberg 46, 01257 Dresden",
  lat: 50.9965,
  lng: 13.8195,
} as const;

export type ServiceFaq = {
  id: string;
  question: string;
  answer: string;
};

export const SERVICE_FAQS: ServiceFaq[] = [
  {
    id: "engine",
    question: "Fahrzeug springt nicht an – was tun?",
    answer:
      "Handbremse, Gangstellung und Batterie prüfen. Bei Diesel ggf. Vorglühen abwarten. Wenn nichts hilft: Position per GPS teilen und CarWo anrufen – nicht mit Starthilfe experimentieren, wenn du unsicher bist.",
  },
  {
    id: "flat",
    question: "Reifenpanne unterwegs?",
    answer:
      "Sicher abstellen, Warnblinker und Warnweste. Bei Wohnwagen: nur wenn sicher und geübt wechseln – sonst Pannendienst und CarWo informieren. GPS-Koordinaten bereithalten.",
  },
  {
    id: "gas",
    question: "Gasgeruch im Fahrzeug?",
    answer:
      "Sofort Flasche zudrehen, keine Schalter/Flammen, Fenster öffnen, Fahrzeug verlassen. Danach CarWo oder Notdienst rufen. Bei akuter Gefahr: 112.",
  },
  {
    id: "water",
    question: "Kein Wasser oder Toilette voll?",
    answer:
      "Frischwassertank und Pumpe prüfen, Abwasser und Kassette entleeren. Entsorgungspunkte findest du im Dresden-Guide bzw. über die Umkreissuche. Bei Defekt CarWo kontaktieren.",
  },
  {
    id: "power",
    question: "Kein 230‑V-Strom / Sicherungen?",
    answer:
      "Landstromstecker, CEE-Kabel und FI/Sicherungen am Stellplatz prüfen. Bordbatterie und Wechselrichter nicht überlasten. Bei anhaltendem Fehler Fotos machen und CarWo anrufen.",
  },
  {
    id: "accident",
    question:
      "Unfall oder medizinischer Notfall?",
    answer:
      "Bei Verletzten oder Gefahr für Leib und Leben immer zuerst 112. Danach – sobald sicher – CarWo informieren und Standort teilen.",
  },
];

export function googleMapsDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

export function appleMapsDirectionsUrl(address: string): string {
  return `https://maps.apple.com/?daddr=${encodeURIComponent(address)}`;
}

export function googleMapsSearchNearUrl(
  query: string,
  nearAddress: string,
): string {
  return `https://www.google.com/maps/search/${encodeURIComponent(`${query} in der Nähe von ${nearAddress}`)}`;
}

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export function mapsPinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function whatsappShareUrl(phone: string | null, text: string): string {
  const encoded = encodeURIComponent(text);
  if (phone) {
    const digits = normalizePhoneForLinks(phone).replace(/\D/g, "");
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function smsShareUrl(phone: string | null, text: string): string {
  const body = encodeURIComponent(text);
  if (phone) {
    const target = normalizePhoneForLinks(phone);
    return `sms:${target}?&body=${body}`;
  }
  return `sms:?&body=${body}`;
}
