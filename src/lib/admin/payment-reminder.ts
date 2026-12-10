import type { BookingPaymentKind } from "@/lib/admin/booking-payments";
import { formatDateDe, formatEuro } from "@/lib/utils/format";

export const PAYMENT_REMINDER_SUBJECT_KEY = "payment_reminder_subject";
export const PAYMENT_REMINDER_BODY_KEY = "payment_reminder_body";

export const DEFAULT_PAYMENT_REMINDER_SUBJECT =
  "Zahlungserinnerung · {kind} · {booking_number}";

/** Einzeiler-Vorlage; Platzhalter siehe applyPaymentReminderTemplate. */
export const DEFAULT_PAYMENT_REMINDER_BODY =
  "Hallo {name}, bitte denk an die offene {kind} von {amount}, fällig am {due_date} (Buchung {booking_number}). Viele Grüße, CarWo";

export type PaymentReminderVars = {
  name: string;
  kind: string;
  amount: string;
  due_date: string;
  booking_number: string;
};

export function paymentReminderSettingsFromMap(settings: Record<string, string>): {
  subject: string;
  body: string;
} {
  const subject = String(settings[PAYMENT_REMINDER_SUBJECT_KEY] ?? "").trim();
  const body = String(settings[PAYMENT_REMINDER_BODY_KEY] ?? "").trim();
  return {
    subject: subject || DEFAULT_PAYMENT_REMINDER_SUBJECT,
    body: body || DEFAULT_PAYMENT_REMINDER_BODY,
  };
}

export function applyPaymentReminderTemplate(
  template: string,
  vars: PaymentReminderVars,
): string {
  return template
    .replaceAll("{name}", vars.name)
    .replaceAll("{kind}", vars.kind)
    .replaceAll("{amount}", vars.amount)
    .replaceAll("{due_date}", vars.due_date)
    .replaceAll("{booking_number}", vars.booking_number);
}

export function paymentReminderKindLabel(kind: BookingPaymentKind): string {
  switch (kind) {
    case "down_payment":
      return "Anzahlung";
    case "balance":
      return "Restzahlung";
    case "deposit":
      return "Kaution";
  }
}

export function buildPaymentReminderVars(options: {
  customerName: string;
  bookingNumber: string;
  kind: BookingPaymentKind;
  amount: number | null;
  dueDate: string | null;
}): PaymentReminderVars {
  return {
    name: options.customerName.trim() || "Mieter",
    kind: paymentReminderKindLabel(options.kind),
    amount:
      options.amount == null ? "–" : formatEuro(options.amount),
    due_date: options.dueDate ? formatDateDe(options.dueDate) : "–",
    booking_number: options.bookingNumber,
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendPaymentReminderEmail(options: {
  to: string;
  subject: string;
  body: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY fehlt." };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "CarWo Dresden <onboarding@resend.dev>";

  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <tr>
          <td style="background:#0f172a;padding:24px 28px;">
            <p style="margin:0;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#ffffff;">
              Car<span style="color:#f59e0b;">Wo</span>
            </p>
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;">Dresden · Zahlungserinnerung</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <p style="margin:0;font-size:15px;line-height:1.6;color:#334155;white-space:pre-wrap;">${escapeHtml(options.body)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
            CarWo Dresden · Am Galgenberg 46 · 01257 Dresden
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [options.to],
        subject: options.subject,
        html,
        text: options.body,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("sendPaymentReminderEmail", response.status, text);
      if (response.status === 403 && text.includes("verify a domain")) {
        return {
          ok: false,
          error:
            "Resend: Absender-Domain nicht verifiziert. Domain bei resend.com/domains hinterlegen und RESEND_FROM_EMAIL auf diese Domain setzen.",
        };
      }
      return { ok: false, error: `Resend ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("sendPaymentReminderEmail", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
