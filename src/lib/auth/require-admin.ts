import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/auth/admin-session";
import { cookies } from "next/headers";

/**
 * Prüft das Admin-Session-Cookie in Server Actions / Server Components.
 * Wirft bei fehlender/ungültiger Session.
 */
export async function requireAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!(await verifyAdminSessionToken(token))) {
    throw new Error("Nicht autorisiert. Bitte erneut anmelden.");
  }
}
