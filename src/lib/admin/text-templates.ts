import {
  DEFAULT_PAYMENT_REMINDER_BODY,
  DEFAULT_PAYMENT_REMINDER_SUBJECT,
} from "@/lib/admin/payment-reminder";

export type TextTemplateField = {
  key: string;
  label: string;
  kind: "input" | "textarea";
  rows?: number;
  defaultValue: string;
};

export type TextTemplateDef = {
  id: string;
  title: string;
  description: string;
  placeholders: string[];
  usedIn: string;
  fields: TextTemplateField[];
};

export const DEFAULT_SHORT_RENTAL_HINT =
  "Kürzere Mietzeiten bzw. kurzfristige Buchungen sind nur als Anfrage möglich. Bitte den Kunden auf {email} verweisen.";

export const DEFAULT_ACCESS_LETTER_INTRO =
  "willkommen bei CarWo Dresden. Mit diesem Blatt loggst du dich in die Mieter-App ein. Bis zur Abholung: Mietklasse, Videos und Kosten – das konkrete Fahrzeug am Abholtag.";

export const DEFAULT_BOOKING_ANFRAGE_SUBJECT =
  "Deine Anfrage {booking_number} · CarWo Dresden";

export const DEFAULT_BOOKING_ANFRAGE_BODY =
  "Hallo {name},\n\nvielen Dank für deine Anfrage {booking_number} ({start}–{end}). Wir melden uns in Kürze mit den nächsten Schritten.\n\n{signature}";

export const DEFAULT_EXTENSION_MAIL_SUBJECT =
  "Verlängerung zu {booking_number} · CarWo";

export const DEFAULT_EXTENSION_MAIL_BODY =
  "Hallo {name},\n\nzu deiner Buchung {booking_number} haben wir deine Verlängerungsanfrage erhalten. Wir prüfen die Verfügbarkeit und melden uns.\n\n{signature}";

export const DEFAULT_DAMAGE_CUSTOMER_SUBJECT =
  "Schadensmeldung {booking_number} · CarWo";

export const DEFAULT_DAMAGE_CUSTOMER_BODY =
  "Hallo {name},\n\nwir haben deine Schadensmeldung zu Buchung {booking_number} erhalten und kümmern uns darum. Bei Rückfragen antworte einfach auf diese Mail.\n\n{signature}";

export const DEFAULT_CUSTOMER_MAIL_SIGNATURE =
  "Viele Grüße\nDein CarWo-Team\nDresden · Am Galgenberg 46";

export const DEFAULT_PAYMENT_NOTE =
  "Anzahlung und Restzahlung per Überweisung. Kaution am Abholtag.";

/** Alle Textvorlagen-Keys in rental_settings. */
export const TEXT_TEMPLATE_KEYS = [
  "payment_reminder_subject",
  "payment_reminder_body",
  "payment_note",
  "short_rental_hint",
  "access_letter_intro",
  "booking_anfrage_mail_subject",
  "booking_anfrage_mail_body",
  "extension_mail_subject",
  "extension_mail_body",
  "damage_customer_mail_subject",
  "damage_customer_mail_body",
  "customer_mail_signature",
] as const;

export type TextTemplateKey = (typeof TEXT_TEMPLATE_KEYS)[number];

export const TEXT_TEMPLATES: TextTemplateDef[] = [
  {
    id: "payment_reminder",
    title: "Zahlungserinnerung",
    description: "E-Mail aus der Buchung an Mieter bei offener Zahlung.",
    placeholders: [
      "{name}",
      "{kind}",
      "{amount}",
      "{due_date}",
      "{booking_number}",
    ],
    usedIn: "Buchung → Zahlungserinnerung senden",
    fields: [
      {
        key: "payment_reminder_subject",
        label: "Betreff",
        kind: "input",
        defaultValue: DEFAULT_PAYMENT_REMINDER_SUBJECT,
      },
      {
        key: "payment_reminder_body",
        label: "Text",
        kind: "textarea",
        rows: 4,
        defaultValue: DEFAULT_PAYMENT_REMINDER_BODY,
      },
    ],
  },
  {
    id: "payment_note",
    title: "Zahlungshinweis (Buchungsflow)",
    description: "Kurzer Hinweis im öffentlichen Buchungsprozess.",
    placeholders: [],
    usedIn: "Öffentliche Buchung / Anfrage",
    fields: [
      {
        key: "payment_note",
        label: "Hinweistext",
        kind: "textarea",
        rows: 3,
        defaultValue: DEFAULT_PAYMENT_NOTE,
      },
    ],
  },
  {
    id: "short_rental_hint",
    title: "Hinweis Kurz-/Sofortbuchung",
    description:
      "Wird angezeigt, wenn Mindestmietdauer oder Vorlauf nur als Anfrage möglich ist.",
    placeholders: ["{email}"],
    usedIn: "Admin-Buchung & Regelprüfung",
    fields: [
      {
        key: "short_rental_hint",
        label: "Hinweistext",
        kind: "textarea",
        rows: 3,
        defaultValue: DEFAULT_SHORT_RENTAL_HINT,
      },
    ],
  },
  {
    id: "access_letter",
    title: "Zugangsblatt – Begrüßung",
    description: "Einleitungstext auf dem gedruckten Mieter-Zugangsblatt.",
    placeholders: [],
    usedIn: "Buchung → Zugangsblatt PDF",
    fields: [
      {
        key: "access_letter_intro",
        label: "Begrüßungstext",
        kind: "textarea",
        rows: 4,
        defaultValue: DEFAULT_ACCESS_LETTER_INTRO,
      },
    ],
  },
  {
    id: "booking_anfrage_mail",
    title: "Antwort auf Buchungsanfrage",
    description: "Vorlage zum Kopieren/Versenden, wenn eine Anfrage eingeht.",
    placeholders: [
      "{name}",
      "{booking_number}",
      "{start}",
      "{end}",
      "{signature}",
    ],
    usedIn: "Textvorlage für Admin (Kopieren)",
    fields: [
      {
        key: "booking_anfrage_mail_subject",
        label: "Betreff",
        kind: "input",
        defaultValue: DEFAULT_BOOKING_ANFRAGE_SUBJECT,
      },
      {
        key: "booking_anfrage_mail_body",
        label: "Text",
        kind: "textarea",
        rows: 6,
        defaultValue: DEFAULT_BOOKING_ANFRAGE_BODY,
      },
    ],
  },
  {
    id: "extension_mail",
    title: "Antwort Verlängerung",
    description: "Vorlage bei Mieter-Anfragen auf längere Mietzeit.",
    placeholders: ["{name}", "{booking_number}", "{signature}"],
    usedIn: "Textvorlage für Admin (Kopieren)",
    fields: [
      {
        key: "extension_mail_subject",
        label: "Betreff",
        kind: "input",
        defaultValue: DEFAULT_EXTENSION_MAIL_SUBJECT,
      },
      {
        key: "extension_mail_body",
        label: "Text",
        kind: "textarea",
        rows: 6,
        defaultValue: DEFAULT_EXTENSION_MAIL_BODY,
      },
    ],
  },
  {
    id: "damage_customer_mail",
    title: "Antwort Schaden (an Mieter)",
    description: "Vorlage zur Bestätigung einer Schadensmeldung.",
    placeholders: ["{name}", "{booking_number}", "{signature}"],
    usedIn: "Textvorlage für Admin (Kopieren)",
    fields: [
      {
        key: "damage_customer_mail_subject",
        label: "Betreff",
        kind: "input",
        defaultValue: DEFAULT_DAMAGE_CUSTOMER_SUBJECT,
      },
      {
        key: "damage_customer_mail_body",
        label: "Text",
        kind: "textarea",
        rows: 6,
        defaultValue: DEFAULT_DAMAGE_CUSTOMER_BODY,
      },
    ],
  },
  {
    id: "signature",
    title: "E-Mail-Signatur",
    description: "Gemeinsame Signatur für Mail-Vorlagen ({signature}).",
    placeholders: [],
    usedIn: "Platzhalter in anderen Vorlagen",
    fields: [
      {
        key: "customer_mail_signature",
        label: "Signatur",
        kind: "textarea",
        rows: 4,
        defaultValue: DEFAULT_CUSTOMER_MAIL_SIGNATURE,
      },
    ],
  },
];

export function textTemplateValue(
  settings: Record<string, string>,
  key: TextTemplateKey | string,
  fallback: string,
): string {
  const value = String(settings[key] ?? "").trim();
  return value || fallback;
}

export function applySimpleTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, value);
  }
  return out;
}
