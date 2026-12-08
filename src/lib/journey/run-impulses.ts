import {
  addDaysIso,
  getBerlinDateAndHour,
  halfwayDate,
} from "@/lib/journey/berlin-time";
import {
  applyImpulsePlaceholders,
  sendImpulseEmail,
  sendPushForBooking,
} from "@/lib/journey/send";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Booking,
  ImpulseLog,
  JourneyImpulse,
  Vehicle,
} from "@/types/database";

export type ImpulseRunResult = {
  berlinDate: string;
  berlinHour: number;
  checkedBookings: number;
  triggered: Array<{
    bookingId: string;
    bookingNumber: string;
    triggerKey: string;
    pushSent: boolean;
    emailSent: boolean;
  }>;
  skipped: number;
  errors: string[];
};

type BookingRow = Booking & {
  vehicles: Pick<Vehicle, "id" | "name"> | null;
  impulse_logs: Array<Pick<ImpulseLog, "trigger_key">> | null;
};

function shouldTrigger(
  triggerKey: string,
  booking: Pick<Booking, "start_date" | "end_date">,
  today: string,
  hour: number,
  sendHour: number,
): boolean {
  if (hour < sendHour) return false;

  if (triggerKey === "day_1_afternoon") {
    return today === booking.start_date;
  }

  if (triggerKey === "halfway") {
    const mid = halfwayDate(booking.start_date, booking.end_date);
    return mid != null && today === mid;
  }

  if (triggerKey === "day_before_return") {
    return today === addDaysIso(booking.end_date, -1);
  }

  return false;
}

export async function runJourneyImpulses(
  now = new Date(),
): Promise<ImpulseRunResult> {
  const { date: berlinDate, hour: berlinHour } = getBerlinDateAndHour(now);
  const result: ImpulseRunResult = {
    berlinDate,
    berlinHour,
    checkedBookings: 0,
    triggered: [],
    skipped: 0,
    errors: [],
  };

  const supabase = createAdminClient();

  const { data: rulesRaw, error: rulesError } = await supabase
    .from("journey_impulses")
    .select("*")
    .eq("is_active", true);

  if (rulesError) {
    result.errors.push(`Regeln laden: ${rulesError.message}`);
    return result;
  }

  const rules = (rulesRaw ?? []) as JourneyImpulse[];
  if (rules.length === 0) return result;

  // Laufende oder heute startende / morgen endende Buchungen im Fenster
  const { data: bookingsRaw, error: bookingsError } = await supabase
    .from("bookings")
    .select(
      "*, vehicles(id, name), impulse_logs(trigger_key)",
    )
    .lte("start_date", berlinDate)
    .gte("end_date", berlinDate);

  if (bookingsError) {
    result.errors.push(`Buchungen laden: ${bookingsError.message}`);
    return result;
  }

  const bookings = (bookingsRaw ?? []) as BookingRow[];
  result.checkedBookings = bookings.length;

  for (const booking of bookings) {
    const logged = new Set(
      (booking.impulse_logs ?? []).map((row) => row.trigger_key),
    );
    const firstName = booking.customer_name.split(" ")[0] || booking.customer_name;
    const vehicleName = booking.vehicles?.name ?? "Fahrzeug";

    for (const rule of rules) {
      if (logged.has(rule.trigger_key)) {
        result.skipped += 1;
        continue;
      }

      if (
        !shouldTrigger(
          rule.trigger_key,
          booking,
          berlinDate,
          berlinHour,
          rule.send_hour,
        )
      ) {
        continue;
      }

      const title = applyImpulsePlaceholders(rule.title, firstName, vehicleName);
      const message = applyImpulsePlaceholders(
        rule.message,
        firstName,
        vehicleName,
      );

      let pushSent = false;
      let emailSent = false;

      if (rule.send_push) {
        try {
          pushSent = await sendPushForBooking({
            bookingId: booking.id,
            title,
            body: message,
            targetPath: rule.target_path || "/dashboard",
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Push-Fehler";
          result.errors.push(`${booking.booking_number}/${rule.trigger_key}: ${msg}`);
        }
      }

      if (rule.send_email && booking.customer_email) {
        try {
          emailSent = await sendImpulseEmail({
            to: booking.customer_email,
            title,
            message,
            targetPath: rule.target_path || "/dashboard",
            customerName: booking.customer_name,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "E-Mail-Fehler";
          result.errors.push(`${booking.booking_number}/${rule.trigger_key}: ${msg}`);
        }
      }

      const { error: logError } = await supabase.from("impulse_logs").insert({
        booking_id: booking.id,
        trigger_key: rule.trigger_key,
        push_sent: pushSent,
        email_sent: emailSent,
      });

      if (logError) {
        // Unique-Verletzung = parallel schon geloggt → überspringen
        if (logError.code === "23505") {
          result.skipped += 1;
          continue;
        }
        result.errors.push(
          `Log ${booking.booking_number}/${rule.trigger_key}: ${logError.message}`,
        );
        continue;
      }

      result.triggered.push({
        bookingId: booking.id,
        bookingNumber: booking.booking_number,
        triggerKey: rule.trigger_key,
        pushSent,
        emailSent,
      });
    }
  }

  return result;
}
