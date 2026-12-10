"use client";

import { CategoryLockedNotice } from "@/components/renter/CategoryLockedNotice";
import { FerryMeasureCard } from "@/components/renter/FerryMeasureCard";
import { useRenterData } from "@/components/renter/RenterDataContext";
import Link from "next/link";

export default function FerryCardPage() {
  const { vehicle, booking, vehicleRevealed } = useRenterData();

  if (!vehicleRevealed) {
    return (
      <div className="space-y-4 px-1 pb-4 pt-2">
        <Link
          href="/dashboard/vehicle"
          className="text-sm font-semibold text-slate-600 underline-offset-4 hover:underline"
        >
          ← Mein Camper
        </Link>
        <h1 className="text-xl font-semibold text-carwo-ink">Maßkarte</h1>
        <CategoryLockedNotice startDate={booking.start_date} />
      </div>
    );
  }

  return <FerryMeasureCard vehicle={vehicle} />;
}
