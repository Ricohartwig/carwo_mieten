import { Mail } from "lucide-react";

type ContactCardProps = {
  name: string;
  email: string;
};

export function ContactCard({ name, email }: ContactCardProps) {
  return (
    <aside className="carwo-rise-delay border-t border-white/10 pt-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-carwo-yellow">
        Direktkontakt
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        Fragen zur Tour oder zum Fahrzeug? Schreib uns – wir antworten persönlich.
      </p>
      <p className="mt-3 text-sm font-medium text-white">{name}</p>
      <a
        href={`mailto:${email}`}
        className="mt-1 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-slate-200 underline-offset-4 transition hover:text-carwo-yellow hover:underline"
      >
        <Mail className="h-4 w-4 text-carwo-yellow" />
        {email}
      </a>
    </aside>
  );
}
