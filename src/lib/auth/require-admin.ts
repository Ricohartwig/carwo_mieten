import {
  ADMIN_SESSION_COOKIE,
  readAdminSessionToken,
} from "@/lib/auth/admin-session";
import { cookies } from "next/headers";

export type AdminActor = {
  email: string;
};

function fallbackAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}

/**
 * Prüft das Admin-Session-Cookie in Server Actions / Server Components.
 * Liefert die Admin-E-Mail für Audit-Logs (Session, sonst ADMIN_EMAIL-Fallback).
 * Wirft bei fehlender/ungültiger Session.
 */
export async function requireAdminSession(): Promise<AdminActor> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await readAdminSessionToken(token);
  if (!session) {
    throw new Error("Nicht autorisiert. Bitte erneut anmelden.");
  }

  const email = session.email || fallbackAdminEmail();
  if (!email) {
    throw new Error(
      "Admin-Identität fehlt. Bitte erneut anmelden (ADMIN_EMAIL prüfen).",
    );
  }

  return { email };
}
