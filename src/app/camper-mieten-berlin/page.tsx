import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Berlin – Abholung Dresden",
  description:
    "Alternative zu Camper mieten in Berlin: Abholung bei CarWo in Dresden. Oft entspannter Start Richtung Sachsen & Tschechien.",
};

export default function CamperMietenBerlinPage() {
  return (
    <CityLanding
      city="Berlin"
      travelHint="ca. 2–2,5 Stunden – dafür direkter Start Richtung Sächsische Schweiz und Tschechien."
      title="Camper mieten ab Berlin – Abholung Dresden"
      description="Statt in Berlin zu mieten: Camper bei CarWo in Dresden abholen und sofort Richtung Süden/Osten starten. Persönliche Übergabe am Galgenberg."
    />
  );
}
