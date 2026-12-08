import {
  ADMIN_SESSION_COOKIE,
  timingSafeEqualString,
  verifyAdminSessionToken,
} from "@/lib/auth/admin-session";
import { runJourneyImpulses } from "@/lib/journey/run-impulses";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function isAuthorized(request: Request): Promise<boolean> {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret && authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (timingSafeEqualString(token, cronSecret)) return true;
  }

  // Manuelles Testen aus dem Admin
  const cookieStore = await cookies();
  const adminToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (await verifyAdminSessionToken(adminToken)) return true;

  return false;
}

export async function GET(request: Request) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    const result = await runJourneyImpulses();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unbekannter Fehler";
    console.error("journey-impulses cron", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}
