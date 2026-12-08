import { VehicleHome } from "@/components/renter/VehicleHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mein Camper",
};

export const instant = false;

export default function DashboardVehiclePage() {
  return <VehicleHome />;
}
