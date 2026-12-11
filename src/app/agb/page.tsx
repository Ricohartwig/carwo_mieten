import { LegalPage } from "@/components/marketing/LegalPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AGB",
  description: "Allgemeine Geschäftsbedingungen CarWo Camper-Vermietung.",
};

export default function AgbPage() {
  return (
    <LegalPage title="AGB">
      <p>
        Die AGB der Vermietung findest du unter{" "}
        <a
          href="https://carwo.de/agb"
          className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          rel="noreferrer"
          target="_blank"
        >
          carwo.de/agb
        </a>
        . Im Buchungsflow bestätigst du AGB und Datenschutz vor dem Absenden.
      </p>
    </LegalPage>
  );
}
