import { createAdminClient } from "@/lib/supabase/admin";
import { resolveAppOrigin } from "@/lib/utils/app-url";
import type { JourneyImpulse, PushSubscriptionRow } from "@/types/database";
import { sendNotification, setVapidDetails } from "web-push";

export function applyImpulsePlaceholders(
  template: string,
  name: string,
  vehicle: string,
): string {
  return template
    .replaceAll("{name}", name)
    .replaceAll("{vehicle}", vehicle);
}

function configureWebPush(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:service@carwo.de";
  if (!publicKey || !privateKey) return false;
  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function sendPushForBooking(options: {
  bookingId: string;
  title: string;
  body: string;
  targetPath: string;
}): Promise<boolean> {
  if (!configureWebPush()) return false;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("*")
    .eq("booking_id", options.bookingId);

  if (error) {
    console.error("sendPushForBooking:load", error.message);
    return false;
  }

  const rows = (data ?? []) as PushSubscriptionRow[];
  if (rows.length === 0) return false;

  const origin = resolveAppOrigin();
  const url = options.targetPath.startsWith("http")
    ? options.targetPath
    : `${origin}${options.targetPath.startsWith("/") ? "" : "/"}${options.targetPath}`;

  const payload = JSON.stringify({
    title: options.title,
    body: options.body,
    url,
  });

  let anySent = false;

  await Promise.all(
    rows.map(async (row) => {
      try {
        await sendNotification(
          {
            endpoint: row.endpoint,
            keys: { p256dh: row.p256dh, auth: row.auth },
          },
          payload,
        );
        anySent = true;
      } catch (err) {
        const statusCode =
          err && typeof err === "object" && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : undefined;
        if (statusCode === 404 || statusCode === 410) {
          await supabase.from("push_subscriptions").delete().eq("id", row.id);
        } else {
          console.error("sendPushForBooking:send", err);
        }
      }
    }),
  );

  return anySent;
}

export async function sendImpulseEmail(options: {
  to: string;
  title: string;
  message: string;
  targetPath: string;
  customerName: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "CarWo Dresden <onboarding@resend.dev>";
  const origin = resolveAppOrigin();
  const loginUrl = origin ? `${origin}/login` : "/login";
  const ctaPath = options.targetPath.startsWith("http")
    ? options.targetPath
    : `${origin}${options.targetPath.startsWith("/") ? "" : "/"}${options.targetPath}`;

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
            <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;">Dresden · Reise-Impuls</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#0f172a;">${escapeHtml(options.title)}</h1>
            <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">${escapeHtml(options.message)}</p>
            <a href="${escapeHtml(ctaPath || loginUrl)}" style="display:inline-block;background:#f59e0b;color:#0f172a;font-weight:700;text-decoration:none;padding:12px 18px;border-radius:12px;font-size:14px;">
              Zur CarWo App
            </a>
            <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#64748b;">
              Hallo ${escapeHtml(options.customerName.split(" ")[0] || options.customerName)},
              du kannst dich jederzeit mit Buchungsnummer und Freischaltcode anmelden:
              <a href="${escapeHtml(loginUrl)}" style="color:#b45309;">${escapeHtml(loginUrl)}</a>
            </p>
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
        subject: options.title,
        html,
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error("sendImpulseEmail", response.status, text);
      if (response.status === 403 && text.includes("verify a domain")) {
        console.error(
          "sendImpulseEmail: Resend-Domain nicht verifiziert – RESEND_FROM_EMAIL muss eine verifizierte Domain nutzen.",
        );
      }
      return false;
    }
    return true;
  } catch (err) {
    console.error("sendImpulseEmail", err);
    return false;
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function impulseChannelsEnabled(rule: JourneyImpulse): boolean {
  return rule.send_push || rule.send_email;
}
