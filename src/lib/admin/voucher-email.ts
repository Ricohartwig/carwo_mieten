export const DEFAULT_VOUCHER_EMAIL_SUBJECT =
  "Dein CarWo-Gutschein {code} · {amount}";

export const DEFAULT_VOUCHER_EMAIL_BODY =
  "Hallo {name},\n\nals Dankeschön erhältst du einen CarWo-Gutschein über {amount}.\n\nCode: {code}\nGültig bis: {valid_until}\n\n{message}\n\nEinfach bei der nächsten Buchung angeben – wir freuen uns auf dich!\n\nViele Grüße\nDein CarWo-Team\nDresden · Am Galgenberg 46";

export type VoucherEmailVars = {
  name: string;
  code: string;
  amount: string;
  valid_until: string;
  message: string;
  title: string;
};

export function applyVoucherEmailTemplate(
  template: string,
  vars: VoucherEmailVars,
): string {
  return template
    .replaceAll("{name}", vars.name)
    .replaceAll("{code}", vars.code)
    .replaceAll("{amount}", vars.amount)
    .replaceAll("{valid_until}", vars.valid_until)
    .replaceAll("{message}", vars.message)
    .replaceAll("{title}", vars.title);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendVoucherEmail(options: {
  to: string;
  subject: string;
  body: string;
  code: string;
  amountLabel: string;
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
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;">Dresden · Gutschein</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <div style="margin:0 0 20px;padding:16px 18px;border-radius:12px;background:#fffbeb;border:1px solid #fcd34d;">
              <p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#92400e;font-weight:700;">Gutscheincode</p>
              <p style="margin:8px 0 0;font-size:28px;font-weight:800;letter-spacing:0.04em;color:#0f172a;">${escapeHtml(options.code)}</p>
              <p style="margin:8px 0 0;font-size:16px;font-weight:700;color:#b45309;">${escapeHtml(options.amountLabel)}</p>
            </div>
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
        text: `${options.body}\n\nCode: ${options.code}\nWert: ${options.amountLabel}`,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("sendVoucherEmail", response.status, text);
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
    console.error("sendVoucherEmail", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
