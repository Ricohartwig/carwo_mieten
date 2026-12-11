"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CustomerActionState = {
  error?: string;
  success?: string;
  /** Bei E-Mail-Duplikat beim Anlegen. */
  duplicateCustomerId?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emptyToNull(value: FormDataEntryValue | null): string | null {
  const raw = String(value ?? "").trim();
  return raw || null;
}

function parseCustomerPayload(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const emailRaw = emptyToNull(formData.get("email"));
  const email = emailRaw ? emailRaw.toLowerCase() : null;
  const phone = emptyToNull(formData.get("phone"));
  const street = emptyToNull(formData.get("street"));
  const houseNumber = emptyToNull(formData.get("house_number"));
  const postalCode = emptyToNull(formData.get("postal_code"));
  const city = emptyToNull(formData.get("city"));
  const country = String(formData.get("country") ?? "DE").trim() || "DE";
  const company = emptyToNull(formData.get("company"));
  const dateOfBirth = emptyToNull(formData.get("date_of_birth"));
  const driversLicense = emptyToNull(formData.get("drivers_license_number"));
  const notes = emptyToNull(formData.get("notes"));

  if (!name) return { error: "Name ist Pflicht." } as const;
  if (email && !EMAIL_PATTERN.test(email)) {
    return { error: "E-Mail ist ungültig." } as const;
  }

  return {
    payload: {
      name,
      email,
      phone,
      street,
      house_number: houseNumber,
      postal_code: postalCode,
      city,
      country,
      company,
      date_of_birth: dateOfBirth,
      drivers_license_number: driversLicense,
      notes,
      updated_at: new Date().toISOString(),
    },
  } as const;
}

export async function createCustomerAction(
  _prev: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = parseCustomerPayload(formData);
  if ("error" in parsed) return { error: parsed.error };

  try {
    const supabase = createAdminClient();
    const force = String(formData.get("force_create") ?? "") === "1";

    if (parsed.payload.email && !force) {
      const { data: existing } = await supabase
        .from("customers")
        .select("id, name")
        .eq("email", parsed.payload.email)
        .limit(1)
        .maybeSingle();
      if (existing) {
        return {
          error: `E-Mail bereits bei „${existing.name}“ hinterlegt. Bestehenden Mieter öffnen oder erneut speichern mit Bestätigung.`,
          duplicateCustomerId: existing.id,
        };
      }
    }

    const { data, error } = await supabase
      .from("customers")
      .insert(parsed.payload)
      .select("id")
      .single();

    if (error) return { error: error.message };
    revalidatePath("/admin/customers");
    redirect(`/admin/customers/${data.id}`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return {
      error: err instanceof Error ? err.message : "Mieter konnte nicht angelegt werden.",
    };
  }
}

export async function updateCustomerAction(
  id: string,
  _prev: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = parseCustomerPayload(formData);
  if ("error" in parsed) return { error: parsed.error };

  try {
    const supabase = createAdminClient();
    const { error } = await supabase
      .from("customers")
      .update(parsed.payload)
      .eq("id", id);

    if (error) return { error: error.message };

    // Denormalisierte Felder an Buchungen spiegeln
    await supabase
      .from("bookings")
      .update({
        customer_name: parsed.payload.name,
        customer_email: parsed.payload.email,
      })
      .eq("customer_id", id);

    revalidatePath("/admin/customers");
    revalidatePath(`/admin/customers/${id}`);
    revalidatePath("/admin");
    return { success: "Mieter gespeichert." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Speichern fehlgeschlagen.",
    };
  }
}

export async function deleteCustomerAction(
  id: string,
): Promise<{ error?: string }> {
  try {
    const supabase = createAdminClient();
    const { count } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("customer_id", id);

    if ((count ?? 0) > 0) {
      return {
        error:
          "Mieter hat noch Buchungen. Zuerst Buchungen umhängen oder den Mieter behalten.",
      };
    }

    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (error) return { error: error.message };
    revalidatePath("/admin/customers");
    redirect("/admin/customers");
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return {
      error: err instanceof Error ? err.message : "Löschen fehlgeschlagen.",
    };
  }
}

export async function searchCustomersAction(
  query: string,
): Promise<{ customers: Array<{
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  postal_code: string | null;
  street: string | null;
  house_number: string | null;
}>; error?: string }> {
  try {
    const { searchCustomers } = await import("@/lib/admin/data");
    const customers = await searchCustomers(query, 25);
    return {
      customers: customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        city: c.city,
        postal_code: c.postal_code,
        street: c.street,
        house_number: c.house_number,
      })),
    };
  } catch (err) {
    return {
      customers: [],
      error: err instanceof Error ? err.message : "Suche fehlgeschlagen.",
    };
  }
}

export async function mergeCustomersAction(
  keepId: string,
  dropId: string,
): Promise<{ error?: string; success?: string }> {
  try {
    const { mergeCustomers } = await import("@/lib/admin/data");
    const result = await mergeCustomers({ keepId, dropId });
    if (result.error) return result;
    revalidatePath("/admin/customers");
    revalidatePath(`/admin/customers/${keepId}`);
    revalidatePath("/admin");
    return result;
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Zusammenführen fehlgeschlagen.",
    };
  }
}

export async function linkBookingToCustomerAction(
  bookingId: string,
  customerId: string,
): Promise<{ error?: string; success?: string }> {
  try {
    const { linkBookingToCustomer } = await import("@/lib/admin/data");
    const result = await linkBookingToCustomer({ bookingId, customerId });
    if (result.error) return result;
    revalidatePath("/admin/customers");
    revalidatePath(`/admin/customers/${customerId}`);
    revalidatePath(`/admin/bookings/${bookingId}`);
    revalidatePath("/admin");
    return result;
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Verknüpfen fehlgeschlagen.",
    };
  }
}

export async function createCustomerFromOrphanBookingAction(
  bookingId: string,
): Promise<{ error?: string; success?: string; customerId?: string }> {
  try {
    const { createCustomerFromOrphanBooking } = await import(
      "@/lib/admin/data"
    );
    const result = await createCustomerFromOrphanBooking(bookingId);
    if (result.error) return result;
    revalidatePath("/admin/customers");
    if (result.customerId) {
      revalidatePath(`/admin/customers/${result.customerId}`);
    }
    revalidatePath(`/admin/bookings/${bookingId}`);
    revalidatePath("/admin");
    return result;
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Mieter aus Buchung anlegen fehlgeschlagen.",
    };
  }
}

export async function applyContactFromBookingsAction(
  customerId: string,
): Promise<{ error?: string; success?: string }> {
  try {
    const { applyContactSuggestionsFromBookings } = await import(
      "@/lib/admin/data"
    );
    const result = await applyContactSuggestionsFromBookings(customerId);
    if (result.error) return result;
    revalidatePath("/admin/customers");
    revalidatePath(`/admin/customers/${customerId}`);
    return result;
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Kontaktdaten übernehmen fehlgeschlagen.",
    };
  }
}
