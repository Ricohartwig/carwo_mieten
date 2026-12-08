"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type FeedbackAdminActionState = {
  error?: string;
  success?: string;
};

function revalidateFeedbackPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/feedback");
  revalidatePath("/dashboard");
}

export async function markReviewFeedbackProcessedAction(
  id: string,
): Promise<FeedbackAdminActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("reviews_feedback")
    .update({ status: "bearbeitet" })
    .eq("id", id);

  if (error) {
    console.error("markReviewFeedbackProcessedAction", error.message);
    return {
      error: `Status konnte nicht aktualisiert werden: ${error.message}`,
    };
  }

  revalidateFeedbackPaths();
  return { success: "Als bearbeitet markiert." };
}
