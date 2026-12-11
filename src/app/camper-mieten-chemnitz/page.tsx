import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Chemnitz – Abholung Dresden",
  description:
    "Camper mieten für Chemnitz: Abholung bei CarWo in Dresden. Ideal für Erzgebirge und Touren ab Sachsen.",
};

export default function CamperMietenChemnitzPage() {
  return (
    <CityLanding
      city="Chemnitz"
      travelHint="gut erreichbar Richtung Autobahn, oft unter einer Stunde."
      title="Camper mieten Chemnitz – Abholung Dresden"
      description="CarWo vermietet in Dresden. Gäste aus Chemnitz starten am Galgenberg und sind schnell im Erzgebirge oder unterwegs Richtung Osten."
    />
  );
}
