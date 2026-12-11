import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Berlin – Abholung Dresden",
  description:
    "Camper mieten aus Berlin: Abholung bei CarWo Dresden (ca. 2 Std.). Sächsische Schweiz und Roadtrips ab Sachsen.",
};

export default function CamperMietenBerlinPage() {
  return (
    <CityLanding
      city="Berlin"
      travelHint="ca. 2 Stunden mit dem Auto oder bequem per Bahn + Taxi/ÖPNV zum Galgenberg."
      title="Camper mieten Berlin – Abholung in Dresden"
      description="Wir haben keine Filiale in Berlin. Abholung und Rückgabe sind bei CarWo in Dresden – dafür startet ihr direkt in die Sächsische Schweiz und Mitteldeutschland."
    />
  );
}
