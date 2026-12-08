"use client";

import { FerryMeasureCard } from "@/components/renter/FerryMeasureCard";
import { useRenterData } from "@/components/renter/RenterDataContext";

export default function FerryCardPage() {
  const { vehicle } = useRenterData();
  return <FerryMeasureCard vehicle={vehicle} />;
}
