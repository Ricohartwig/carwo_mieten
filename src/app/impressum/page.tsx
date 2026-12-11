import { LegalPage } from "@/components/marketing/LegalPage";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum CarWo Dresden – Camper Vermietung.",
};

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <p>
        CarWo
        <br />
        Am Galgenberg 46
        <br />
        01257 Dresden
      </p>
      <p>
        Ausführliche Anbieterkennzeichnung und Kontaktdaten findet ihr auch
        unter{" "}
        <a
          href="https://carwo.de"
          className="font-semibold text-amber-800 underline-offset-2 hover:underline"
          rel="noreferrer"
          target="_blank"
        >
          carwo.de
        </a>
        .
      </p>
      <p>
        <Link
          href="/datenschutz"
          className="font-semibold text-amber-800 underline-offset-2 hover:underline"
        >
          Datenschutzerklärung
        </Link>
        {" · "}
        <Link
          href="/agb"
          className="font-semibold text-amber-800 underline-offset-2 hover:underline"
        >
          AGB
        </Link>
      </p>
    </LegalPage>
  );
}
