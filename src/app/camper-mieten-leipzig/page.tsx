import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Leipzig – Abholung Dresden",
  description:
    "Camper mieten für Leipzig: Abholung bei CarWo in Dresden (Am Galgenberg). Verfügbarkeit online prüfen.",
};

export default function CamperMietenLeipzigPage() {
  return (
    <CityLanding
      city="Leipzig"
      travelHint="ca. 1–1,5 Stunden mit dem Auto."
      title="Camper mieten Leipzig – Abholung in Dresden"
      description="Ihr kommt aus Leipzig und wollt flexibel losfahren? Bei CarWo holt ihr euren Camper in Dresden ab und startet direkt in den Urlaub."
    />
  );
}
