import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import Link from "next/link";

type Props = {
  city: string;
  travelHint: string;
  title: string;
  description: string;
};

export function CityLanding({
  city,
  travelHint,
  title,
  description,
}: Props) {
  return (
    <MarketingShell>
      <PageHero
        eyebrow={`Abholung Dresden · für Gäste aus ${city}`}
        title={title}
        description={description}
        secondaryHref="/standort"
        secondaryLabel="Standort & Anfahrt"
      />
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-3xl space-y-4 text-base leading-relaxed text-slate-700">
          <p>
            CarWo vermietet Camper in <strong>Dresden</strong> (Am Galgenberg
            46). Für Gäste aus <strong>{city}</strong> gilt: Abholung und
            Rückgabe immer bei uns vor Ort – {travelHint}
          </p>
          <p>
            Online Verfügbarkeit prüfen, Mietklasse wählen und Anfrage senden.
            Nach der Buchung begleitet euch die Mieter-App mit Guide und
            Service.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <Link
                href="/camper-mieten-dresden"
                className="font-semibold text-amber-800 underline-offset-2 hover:underline"
              >
                Camper mieten Dresden
              </Link>
            </li>
            <li>
              <Link
                href="/mietklassen"
                className="font-semibold text-amber-800 underline-offset-2 hover:underline"
              >
                Alle Mietklassen
              </Link>
            </li>
            <li>
              <Link
                href="/preise"
                className="font-semibold text-amber-800 underline-offset-2 hover:underline"
              >
                Preise & Ablauf
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </MarketingShell>
  );
}
