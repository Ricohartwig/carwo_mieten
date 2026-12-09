import {
  DAMAGE_REPORT_KINDS,
  type DamageReport,
  type DamageReportMessage,
} from "@/types/database";

type WorkshopMailBooking = {
  booking_number: string;
  customer_name: string;
};

type WorkshopMailVehicle = {
  name: string;
  license_plate: string | null;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatBerlin(iso: string): string {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

function kindLabel(kind: DamageReport["kind"]): string {
  return DAMAGE_REPORT_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

function authorLabel(role: DamageReportMessage["author_role"]): string {
  return role === "mitarbeiter" ? "CarWo" : "Mieter";
}

export function buildDamageThreadSummary(options: {
  report: Pick<
    DamageReport,
    "kind" | "note" | "status" | "closed_at" | "closed_by_email"
  >;
  messages: DamageReportMessage[];
  booking: WorkshopMailBooking;
  vehicle: WorkshopMailVehicle;
}): string {
  const lines: string[] = [
    `Schadensvorgang ${options.booking.booking_number}`,
    `Kunde: ${options.booking.customer_name}`,
    `Fahrzeug: ${options.vehicle.name}${
      options.vehicle.license_plate ? ` (${options.vehicle.license_plate})` : ""
    }`,
    `Art: ${kindLabel(options.report.kind)}`,
    `Status: behoben`,
    options.report.closed_at
      ? `Behoben am: ${formatBerlin(options.report.closed_at)}`
      : "",
    options.report.closed_by_email
      ? `Behoben von: ${options.report.closed_by_email}`
      : "",
    "",
    "Verlauf:",
  ];

  for (const message of options.messages) {
    const stamp = formatBerlin(message.created_at);
    const who = authorLabel(message.author_role);
    const body = message.body.trim() || "(kein Text)";
    lines.push(`[${stamp}] ${who}: ${body}`);
    if (message.photo_url) {
      lines.push(`  Foto: ${message.photo_url}`);
    }
  }

  return lines.filter(Boolean).join("\n");
}

export async function sendDamageClosedWorkshopEmail(options: {
  report: DamageReport;
  messages: DamageReportMessage[];
  booking: WorkshopMailBooking;
  vehicle: WorkshopMailVehicle;
  to: string;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY fehlt." };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "CarWo Dresden <onboarding@resend.dev>";

  const summary = buildDamageThreadSummary({
    report: options.report,
    messages: options.messages,
    booking: options.booking,
    vehicle: options.vehicle,
  });

  const photoLinks = options.messages
    .map((message) => message.photo_url)
    .filter((url): url is string => Boolean(url));

  const threadHtml = options.messages
    .map((message) => {
      const photo = message.photo_url
        ? `<p style="margin:8px 0 0;"><a href="${escapeHtml(message.photo_url)}" style="color:#b45309;">Foto öffnen</a></p>
           <p style="margin:8px 0 0;"><img src="${escapeHtml(message.photo_url)}" alt="Schadenfoto" style="max-width:100%;border-radius:12px;" /></p>`
        : "";
      return `<div style="margin:0 0 16px;padding:14px 16px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;">
        <p style="margin:0 0 6px;font-size:12px;color:#64748b;">
          <strong>${escapeHtml(authorLabel(message.author_role))}</strong>
          · ${escapeHtml(formatBerlin(message.created_at))}
        </p>
        <p style="margin:0;font-size:14px;line-height:1.5;color:#0f172a;white-space:pre-wrap;">${escapeHtml(message.body.trim() || "(kein Text)")}</p>
        ${photo}
      </div>`;
    })
    .join("");

  const subject = `Schaden abgeschlossen · ${options.booking.booking_number} · ${options.vehicle.name}`;

  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <tr>
          <td style="background:#0f172a;padding:24px 28px;">
            <p style="margin:0;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#ffffff;">
              Car<span style="color:#f59e0b;">Wo</span>
            </p>
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;">Werkstatt · Schadensvorgang behoben</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#0f172a;">${escapeHtml(subject)}</h1>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Kunde:</strong> ${escapeHtml(options.booking.customer_name)}</p>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Fahrzeug:</strong> ${escapeHtml(options.vehicle.name)}${options.vehicle.license_plate ? ` · ${escapeHtml(options.vehicle.license_plate)}` : ""}</p>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Art:</strong> ${escapeHtml(kindLabel(options.report.kind))}</p>
            <p style="margin:0 0 8px;font-size:14px;color:#334155;"><strong>Behoben am:</strong> ${escapeHtml(options.report.closed_at ? formatBerlin(options.report.closed_at) : "–")}</p>
            <p style="margin:0 0 20px;font-size:14px;color:#334155;"><strong>Behoben von:</strong> ${escapeHtml(options.report.closed_by_email ?? "–")}</p>
            <h2 style="margin:0 0 12px;font-size:16px;color:#0f172a;">Chat-Verlauf</h2>
            ${threadHtml}
            <h2 style="margin:24px 0 8px;font-size:16px;color:#0f172a;">Foto-Links</h2>
            ${
              photoLinks.length > 0
                ? `<ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6;">${photoLinks
                    .map(
                      (url) =>
                        `<li><a href="${escapeHtml(url)}" style="color:#b45309;">${escapeHtml(url)}</a></li>`,
                    )
                    .join("")}</ul>
                   <p style="margin:12px 0 0;font-size:13px;color:#64748b;">Anhänge sind als öffentliche Storage-Links hinterlegt (kein ZIP-Anhang).</p>`
                : `<p style="margin:0;font-size:14px;color:#64748b;">Keine Fotos im Thread.</p>`
            }
            <pre style="margin:24px 0 0;padding:14px;background:#0f172a;color:#e2e8f0;border-radius:12px;font-size:12px;line-height:1.45;white-space:pre-wrap;">${escapeHtml(summary)}</pre>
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
        subject,
        html,
        text: summary,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("sendDamageClosedWorkshopEmail", response.status, text);
      return { ok: false, error: `Resend ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("sendDamageClosedWorkshopEmail", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
