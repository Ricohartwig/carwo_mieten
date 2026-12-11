import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Leipzig – Abholung Dresden",
  description:
    "Camper mieten für Leipzig: Abholung bei CarWo in Dresden (ca. 1–1,5 Std.). Verfügbarkeit online prüfen.",
};

export default function CamperMietenLeipzigPage() {
  return (
    <CityLanding
      city="Leipzig"
      travelHint="ca. 1–1,5 Stunden Anreise, z. B. über die A14."
      title="Camper mieten Leipzig – Start in Dresden"
      description="Kein zweiter Standort in Leipzig: Ihr holt euren Camper bei CarWo in Dresden ab und startet von dort in Richtung Sachsen und darüber hinaus."
    />
  );
}
