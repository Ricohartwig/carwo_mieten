import { Mail } from "lucide-react";

type ContactCardProps = {
  name: string;
  email: string;
};

export function ContactCard({ name, email }: ContactCardProps) {
  return (
    <aside className="carwo-rise-delay rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/5">
      <h2 className="text-sm font-semibold text-carwo-ink">Kontakt</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Fragen zur Vermietung? Wir helfen gerne weiter.
      </p>
      <p className="mt-3 text-sm font-medium text-carwo-ink">{name}</p>
      <a
        href={`mailto:${email}`}
        className="mt-1 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-slate-700 underline-offset-4 hover:text-carwo-ink hover:underline"
      >
        <Mail className="h-4 w-4 text-carwo-yellow" />
        {email}
      </a>
    </aside>
  );
}
