import { CityLanding } from "@/components/marketing/CityLanding";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Camper mieten Chemnitz – Abholung Dresden",
  description:
    "Camper mieten für Chemnitz: Abholung bei CarWo in Dresden. Online Verfügbarkeit prüfen und anfragen.",
};

export default function CamperMietenChemnitzPage() {
  return (
    <CityLanding
      city="Chemnitz"
      travelHint="gut über die A4 / S-Verbindung erreichbar."
      title="Camper mieten Chemnitz – Abholung in Dresden"
      description="Gäste aus Chemnitz und Umgebung holen bei CarWo in Dresden ab – persönlich vor Ort am Galgenberg."
    />
  );
}
