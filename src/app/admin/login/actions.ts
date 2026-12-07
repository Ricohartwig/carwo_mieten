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

export async function loginAdminAction(
  _prev: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const password = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected || !process.env.SESSION_SECRET) {
    return {
      error:
        "Admin-Login ist nicht konfiguriert (ADMIN_PASSWORD / SESSION_SECRET fehlen).",
    };
  }

  if (!password || !timingSafeEqualString(password, expected)) {
    return { error: "Falsches Passwort. Bitte erneut versuchen." };
  }

  const token = await createAdminSessionToken();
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
