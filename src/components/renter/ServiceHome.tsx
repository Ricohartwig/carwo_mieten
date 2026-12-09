"use client";

import { useRenterData } from "@/components/renter/RenterDataContext";
import { ServiceTab } from "@/components/renter/ServiceTab";

export function ServiceHome({
  initialTab,
}: {
  initialTab?: string | null;
}) {
  const data = useRenterData();
  const { booking, review } = data;

  return (
    <div className="pb-4">
      <ServiceTab
        bookingNumber={booking.booking_number}
        category={data.vehicle.category}
        initialTab={initialTab}
        review={review}
      />
    </div>
  );
}
