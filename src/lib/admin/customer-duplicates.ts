import type { Customer } from "@/types/database";

/** Telefon auf Ziffern normalisieren (DE: 0049/49 → lokale 0…). */
export function normalizePhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("49") && digits.length >= 11) {
    digits = `0${digits.slice(2)}`;
  }
  return digits;
}

export function normalizeEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const value = email.trim().toLowerCase();
  return value || null;
}

export type CustomerDuplicateGroup = {
  key: string;
  reason: "email" | "phone" | "email+phone";
  matchValue: string;
  customers: Array<Customer & { booking_count: number }>;
};

/**
 * Gruppen von doppelten Mietern nach E-Mail und/oder normalisierter Telefonnummer.
 * Ein Mieter kann in mehreren Gruppen landen, wenn E-Mail und Telefon getrennt kollidieren.
 */
export function findCustomerDuplicateGroups(
  customers: Array<Customer & { booking_count: number }>,
): CustomerDuplicateGroup[] {
  const byEmail = new Map<string, typeof customers>();
  const byPhone = new Map<string, typeof customers>();

  for (const customer of customers) {
    const email = normalizeEmail(customer.email);
    const phone = normalizePhone(customer.phone);
    if (email) {
      const list = byEmail.get(email) ?? [];
      list.push(customer);
      byEmail.set(email, list);
    }
    if (phone) {
      const list = byPhone.get(phone) ?? [];
      list.push(customer);
      byPhone.set(phone, list);
    }
  }

  const groups: CustomerDuplicateGroup[] = [];
  const seenPairKeys = new Set<string>();

  for (const [email, list] of byEmail) {
    if (list.length < 2) continue;
    const ids = list.map((c) => c.id).sort().join("|");
    const phones = new Set(
      list.map((c) => normalizePhone(c.phone)).filter(Boolean),
    );
    const samePhone = phones.size === 1 && phones.values().next().value;
    const reason = samePhone ? "email+phone" : "email";
    const key = `email:${email}`;
    if (seenPairKeys.has(ids) && reason === "email") {
      // keep email group even if phone also matches
    }
    seenPairKeys.add(ids);
    groups.push({
      key,
      reason,
      matchValue: email,
      customers: list,
    });
  }

  for (const [phone, list] of byPhone) {
    if (list.length < 2) continue;
    const ids = list.map((c) => c.id).sort().join("|");
    // Skip if already covered as email+phone with same set
    const already = groups.some(
      (g) =>
        g.customers.map((c) => c.id).sort().join("|") === ids &&
        (g.reason === "email" || g.reason === "email+phone"),
    );
    if (already) continue;
    groups.push({
      key: `phone:${phone}`,
      reason: "phone",
      matchValue: phone,
      customers: list,
    });
  }

  return groups.sort((a, b) => b.customers.length - a.customers.length);
}
