"use server";

import {
  adminAccountsConfigured,
  findAdminAccountByEmail,
} from "@/lib/auth/admin-accounts";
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

  if (!adminAccountsConfigured()) {
    return {
      error:
        "Admin-Login ist nicht konfiguriert (ADMIN_USERS_JSON bzw. ADMIN_EMAIL / ADMIN_PASSWORD / SESSION_SECRET fehlen).",
    };
  }

  const account = findAdminAccountByEmail(email);
  const passwordOk =
    Boolean(account) &&
    Boolean(password) &&
    timingSafeEqualString(password, account!.password);

  if (!account || !passwordOk) {
    return { error: "E-Mail oder Passwort ungültig. Bitte erneut versuchen." };
  }

  const token = await createAdminSessionToken(account.email);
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
