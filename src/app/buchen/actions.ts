"use server";

import { findOverlappingBookings } from "@/lib/admin/booking-overlap";
import { evaluateRentalRules } from "@/lib/admin/rental-rules";
import {
  findAvailableVehicleId,
  getCategoryDetail,
  getPublicRentalSettings,
  listActiveRentalExtras,
  publicRulesFromSettings,
  resolvePublicBasePrice,
  suggestPublicBookingNumber,
} from "@/lib/booking/data";
import { isIsoDate, isTimeHm } from "@/lib/booking/params";
import { computeBookingPrice, parseEuroSetting } from "@/lib/booking/pricing";
import { isMietklasseCode } from "@/lib/mietklassen";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizePhone } from "@/lib/admin/customer-duplicates";
import { generateAccessCode } from "@/lib/utils/code-generator";
import { redirect } from "next/navigation";

export type PublicBookingState = {
  error?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitPublicBookingAction(
  _prev: PublicBookingState,
  formData: FormData,
): Promise<PublicBookingState> {
  const customerName = String(formData.get("customer_name") ?? "").trim();
  const customerEmail = String(formData.get("customer_email") ?? "").trim();
  const customerPhone = String(formData.get("customer_phone") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim().toUpperCase();
  const startDate = String(formData.get("start") ?? "").trim();
  const endDate = String(formData.get("end") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  const extrasRaw = String(formData.get("extras") ?? "").trim();
  const embed = String(formData.get("embed") ?? "") === "1";
  const selectedExtraIds = extrasRaw
    ? extrasRaw.split(",").map((v) => v.trim()).filter(Boolean)
    : [];

  if (!customerName) return { error: "Bitte Namen angeben." };
  if (!customerEmail || !EMAIL_PATTERN.test(customerEmail)) {
    return { error: "Bitte gültige E-Mail angeben." };
  }
  const phoneNormalized = normalizePhone(customerPhone);
  if (!customerPhone || !phoneNormalized || phoneNormalized.length < 6) {
    return { error: "Bitte gültige Telefonnummer angeben." };
  }
  const acceptLegal = String(formData.get("accept_legal") ?? "").trim();
  if (acceptLegal !== "1" && acceptLegal.toLowerCase() !== "on") {
    return {
      error:
        "Bitte AGB und Datenschutzerklärung bestätigen, bevor du absendest.",
    };
  }
  if (!isMietklasseCode(category)) {
    return { error: "Ungültige Mietklasse." };
  }
  if (!isIsoDate(startDate) || !isIsoDate(endDate) || endDate < startDate) {
    return { error: "Zeitraum ist ungültig." };
  }
  if (!isTimeHm(startTime) || !isTimeHm(endTime)) {
    return { error: "Zeiten sind ungültig." };
  }

  const [detail, extras, settings] = await Promise.all([
    getCategoryDetail({ category, start: startDate, end: endDate }),
    listActiveRentalExtras(),
    getPublicRentalSettings(),
  ]);

  if (!detail) return { error: "Mietklasse nicht gefunden." };

  const rules = evaluateRentalRules({
    startDate,
    endDate,
    rules: publicRulesFromSettings(settings),
  });

  // Öffentlich nur Kategorie: nächstes freies Fahrzeug der Klasse zuweisen
  const vehicleId = await findAvailableVehicleId({
    category,
    start: startDate,
    end: endDate,
  });
  if (!vehicleId) {
    return {
      error:
        "Für diesen Zeitraum ist kein Fahrzeug der gewählten Gruppe verfügbar.",
    };
  }

  const selectedExtras = extras.filter((extra) =>
    selectedExtraIds.includes(extra.id),
  );
  const resolved = await resolvePublicBasePrice({
    category,
    start: startDate,
    end: endDate,
    flatDailyRate: detail.dailyRate,
  });
  const price = computeBookingPrice({
    startDate,
    endDate,
    dailyRate: resolved.dailyRate,
    baseTotalOverride: resolved.baseTotal,
    handoverFeeEur: parseEuroSetting(settings.handover_fee_eur),
    extras: selectedExtras,
    selectedExtraIds,
  });

  const bookingNumber = await suggestPublicBookingNumber();
  const accessCode = generateAccessCode();
  const noteParts = [
    `Öffentliche Anfrage · ${category}`,
    settings.payment_note,
    rules.requiresInquiry
      ? `Hinweis Mietregeln: ${rules.violations.map((v) => v.message).join(" ")}`
      : null,
  ].filter(Boolean);

  try {
    // Race-Schutz: zwischen Verfügbarkeit und Insert nochmals prüfen
    const overlap = await findOverlappingBookings({
      vehicleId,
      startDate,
      endDate,
      startTime,
      endTime,
    });
    if (overlap.error) {
      return { error: overlap.error };
    }
    if (overlap.overlaps.length > 0) {
      return {
        error:
          "Für diesen Zeitraum ist kein Fahrzeug der gewählten Gruppe verfügbar.",
      };
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        booking_number: bookingNumber,
        vehicle_id: vehicleId,
        start_date: startDate,
        end_date: endDate,
        start_time: startTime,
        end_time: endTime,
        access_code: accessCode,
        rental_price: price.grandTotal,
        source: embed ? "embed" : "public",
        booking_status: "anfrage",
        admin_notes: noteParts.join("\n"),
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return {
          error: "Buchungsnummer kollidiert – bitte erneut absenden.",
        };
      }
      return { error: `Anfrage fehlgeschlagen: ${error.message}` };
    }

    if (selectedExtras.length > 0) {
      const rows = selectedExtras.map((extra) => ({
        booking_id: data.id,
        extra_id: extra.id,
        quantity: 1,
        unit_price: Number(extra.price) || 0,
      }));
      const { error: extrasError } = await supabase
        .from("booking_extras")
        .insert(rows);
      if (extrasError) {
        console.error("booking_extras insert", extrasError.message);
      }
    }

    const qs = new URLSearchParams();
    qs.set("nr", bookingNumber);
    if (embed) qs.set("embed", "1");
    redirect(`/buchen/erfolg?${qs.toString()}`);
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    return {
      error: err instanceof Error ? err.message : "Unbekannter Fehler",
    };
  }
}
