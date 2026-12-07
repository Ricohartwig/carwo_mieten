"use server";

import {
  RENTER_SESSION_COOKIE,
  createRenterSessionToken,
  normalizeRenterCredential,
  renterSessionCookieOptions,
} from "@/lib/auth/renter-session";
import { createAdminClient } from "@/lib/supabase/admin";
import { timingSafeEqualString } from "@/lib/auth/admin-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type RenterLoginState = {
  error?: string;
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export async function loginRenterAction(
  _prev: RenterLoginState,
  formData: FormData,
): Promise<RenterLoginState> {
  const bookingNumber = normalizeRenterCredential(
    String(formData.get("booking") ?? ""),
  );
  const accessCode = normalizeRenterCredential(
    String(formData.get("accessCode") ?? ""),
  );

  if (!process.env.SESSION_SECRET) {
    return {
      error: "Login ist nicht konfiguriert (SESSION_SECRET fehlt).",
    };
  }

  if (!bookingNumber || !accessCode) {
    return { error: "Bitte Buchungsnummer und Freischaltcode eingeben." };
  }

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Datenbank ist nicht konfiguriert. Bitte später erneut versuchen.",
    };
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select("id, booking_number, access_code")
      .eq("booking_number", bookingNumber)
      .maybeSingle();

    if (error) {
      console.error("loginRenterAction", error.message);
      return { error: "Anmeldung fehlgeschlagen. Bitte erneut versuchen." };
    }

    if (!data) {
      return { error: "Buchungsnummer oder Freischaltcode ungültig." };
    }

    const expectedCode = normalizeRenterCredential(String(data.access_code));
    if (!timingSafeEqualString(accessCode, expectedCode)) {
      return { error: "Buchungsnummer oder Freischaltcode ungültig." };
    }

    const token = await createRenterSessionToken(
      data.id as string,
      data.booking_number as string,
    );
    const cookieStore = await cookies();
    cookieStore.set(RENTER_SESSION_COOKIE, token, renterSessionCookieOptions());
  } catch (err) {
    console.error("loginRenterAction", err);
    return { error: "Anmeldung fehlgeschlagen. Bitte erneut versuchen." };
  }

  redirect("/dashboard");
}

export async function logoutRenterAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(RENTER_SESSION_COOKIE, "", {
    ...renterSessionCookieOptions(0),
    maxAge: 0,
  });
  redirect("/login");
}
