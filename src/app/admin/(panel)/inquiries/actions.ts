"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import type { InquiryStatus } from "@/types/database";
import { revalidatePath } from "next/cache";

export type InquiryAdminActionState = {
  error?: string;
  success?: string;
};

const ALLOWED_STATUSES: InquiryStatus[] = [
  "neu",
  "in_bearbeitung",
  "erledigt",
];

function revalidateInquiryPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath("/dashboard");
}

export async function updateInquiryStatusAction(
  id: string,
  status: InquiryStatus,
): Promise<InquiryAdminActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return { error: "Ungültiger Status." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("updateInquiryStatusAction", error.message);
    return { error: `Status konnte nicht aktualisiert werden: ${error.message}` };
  }

  revalidateInquiryPaths();
  return { success: "Status aktualisiert." };
}

export async function deleteInquiryAction(
  id: string,
): Promise<InquiryAdminActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);

  if (error) {
    console.error("deleteInquiryAction", error.message);
    return { error: `Löschen fehlgeschlagen: ${error.message}` };
  }

  revalidateInquiryPaths();
  return { success: "Anfrage gelöscht." };
}
