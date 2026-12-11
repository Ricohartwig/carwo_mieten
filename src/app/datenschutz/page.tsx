import { LegalPage } from "@/components/marketing/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutz",
  robots: { index: true, follow: true },
  description: "Datenschutzhinweise zur CarWo Camper-Vermietung.",
};

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutz">
      <p>
        Die verbindliche Datenschutzerklärung für CarWo findest du unter{" "}
        <a
          href="https://carwo.de/datenschutz"
          className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          rel="noreferrer"
          target="_blank"
        >
          carwo.de/datenschutz
        </a>
        .
      </p>
      <p>
        Für Buchungsanfragen verarbeiten wir die von dir angegebenen Kontaktdaten
        zur Bearbeitung der Vermietung. Admin- und Mieterbereiche sind nicht für
        Suchmaschinen indexiert.
      </p>
    </LegalPage>
  );
}
