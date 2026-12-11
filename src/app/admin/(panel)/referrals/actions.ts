"use server";

import { requireAdminSession } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export type ReferralAdminActionState = {
  error?: string;
  success?: string;
};

function revalidateReferralPaths() {
  revalidatePath("/admin/referrals");
  revalidatePath("/dashboard");
}

export async function redeemReferralAction(
  id: string,
): Promise<ReferralAdminActionState> {
  try {
    await requireAdminSession();
  } catch {
    return { error: "Nicht autorisiert. Bitte erneut anmelden." };
  }

  const supabase = createAdminClient();

  const { data: current, error: loadError } = await supabase
    .from("referrals")
    .select("id, times_redeemed, referrer_name, referral_code")
    .eq("id", id)
    .maybeSingle();

  if (loadError) {
    console.error("redeemReferralAction load", loadError.message);
    return { error: `Einlösung fehlgeschlagen: ${loadError.message}` };
  }
  if (!current) {
    return { error: "Empfehlungscode nicht gefunden." };
  }

  const nextCount = Number(current.times_redeemed ?? 0) + 1;

  const { error: updateError } = await supabase
    .from("referrals")
    .update({ times_redeemed: nextCount })
    .eq("id", id);

  if (updateError) {
    console.error("redeemReferralAction update", updateError.message);
    return { error: `Einlösung fehlgeschlagen: ${updateError.message}` };
  }

  revalidateReferralPaths();
  return {
    success: `Einlösung verbucht (${nextCount}×). Jetzt „50-€-Gutschein anlegen“ für ${String(current.referrer_name)} (Code ${String(current.referral_code)}) – dann A4 drucken oder per Mail senden.`,
  };
}
