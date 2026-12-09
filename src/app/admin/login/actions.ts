"use server";

import {
  ADMIN_SESSION_COOKIE,
  adminSessionCookieOptions,
  createAdminSessionToken,
  timingSafeEqualString,
} from "@/lib/auth/admin-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AdminLoginState = {
  error?: string;
};

function normalizeAdminEmail(value: string): string {
  return value.trim().toLowerCase();
}

export async function loginAdminAction(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const email = normalizeAdminEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const expectedEmail = process.env.ADMIN_EMAIL
    ? normalizeAdminEmail(process.env.ADMIN_EMAIL)
    : "";
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword || !process.env.SESSION_SECRET) {
    return {
      error:
        "Admin-Login ist nicht konfiguriert (ADMIN_EMAIL / ADMIN_PASSWORD / SESSION_SECRET fehlen).",
    };
  }

  const emailOk = Boolean(email) && timingSafeEqualString(email, expectedEmail);
  const passwordOk =
    Boolean(password) && timingSafeEqualString(password, expectedPassword);

  if (!emailOk || !passwordOk) {
    return { error: "E-Mail oder Passwort ungültig. Bitte erneut versuchen." };
  }

  const token = await createAdminSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, adminSessionCookieOptions());
  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    ...adminSessionCookieOptions(0),
    maxAge: 0,
  });
  redirect("/admin/login");
}
