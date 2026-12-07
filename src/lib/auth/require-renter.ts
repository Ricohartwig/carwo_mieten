import {
  RENTER_SESSION_COOKIE,
  verifyRenterSessionToken,
  type RenterSessionPayload,
} from "@/lib/auth/renter-session";
import { cookies } from "next/headers";

/**
 * Prüft das Mieter-Session-Cookie in Server Actions / Server Components.
 * Wirft bei fehlender/ungültiger Session.
 */
export async function requireRenterSession(): Promise<RenterSessionPayload> {
  const cookieStore = await cookies();
  const token = cookieStore.get(RENTER_SESSION_COOKIE)?.value;
  const session = await verifyRenterSessionToken(token);
  if (!session) {
    throw new Error("Nicht autorisiert. Bitte erneut anmelden.");
  }
  return session;
}
