/**
 * Admin-Accounts für den Mitarbeiter-Login.
 * - Legacy: ADMIN_EMAIL + ADMIN_PASSWORD
 * - Mehrere Accounts: ADMIN_USERS_JSON = [{"email":"...","password":"...","name":"Frank"}, ...]
 */

export type AdminAccount = {
  email: string;
  password: string;
  name?: string;
};

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function parseUsersJson(raw: string | undefined): AdminAccount[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const accounts: AdminAccount[] = [];
    for (const row of parsed) {
      if (!row || typeof row !== "object") continue;
      const email = normalizeEmail(String((row as { email?: unknown }).email ?? ""));
      const password = String((row as { password?: unknown }).password ?? "");
      const nameRaw = (row as { name?: unknown }).name;
      const name =
        typeof nameRaw === "string" && nameRaw.trim()
          ? nameRaw.trim()
          : undefined;
      if (!email || !password) continue;
      accounts.push({ email, password, name });
    }
    return accounts;
  } catch {
    console.error("ADMIN_USERS_JSON ist kein gültiges JSON.");
    return [];
  }
}

/** Alle konfigurierten Admin-Accounts (JSON + Legacy-Env). */
export function listAdminAccounts(): AdminAccount[] {
  const fromJson = parseUsersJson(process.env.ADMIN_USERS_JSON);
  const legacyEmail = process.env.ADMIN_EMAIL
    ? normalizeEmail(process.env.ADMIN_EMAIL)
    : "";
  const legacyPassword = process.env.ADMIN_PASSWORD ?? "";

  const accounts = [...fromJson];
  if (legacyEmail && legacyPassword) {
    const already = accounts.some((a) => a.email === legacyEmail);
    if (!already) {
      accounts.push({ email: legacyEmail, password: legacyPassword });
    }
  }
  return accounts;
}

export function findAdminAccountByEmail(
  email: string,
): AdminAccount | undefined {
  const normalized = normalizeEmail(email);
  if (!normalized) return undefined;
  return listAdminAccounts().find((a) => a.email === normalized);
}

export function adminAccountsConfigured(): boolean {
  return listAdminAccounts().length > 0 && Boolean(process.env.SESSION_SECRET);
}
