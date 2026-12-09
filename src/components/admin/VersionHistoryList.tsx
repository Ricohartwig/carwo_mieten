import {
  CURRENT_APP_VERSION,
  VERSION_HISTORY,
  type VersionItem,
  type VersionRelease,
} from "@/lib/admin/version-history";
import { cn } from "@/lib/utils/cn";

function StatusBadge({ status }: { status: NonNullable<VersionItem["status"]> }) {
  const live = status === "live";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        live
          ? "bg-emerald-100 text-emerald-800"
          : "bg-amber-100 text-amber-900",
      )}
    >
      {live ? "live" : "offen"}
    </span>
  );
}

function ReleaseCard({
  release,
  isCurrent,
}: {
  release: VersionRelease;
  isCurrent: boolean;
}) {
  const hasStatus = release.items.some((item) => item.status);

  return (
    <article
      className={cn(
        "rounded-2xl border bg-white px-5 py-4",
        isCurrent ? "border-amber-300 ring-1 ring-amber-200" : "border-slate-200",
      )}
    >
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="font-[family-name:var(--font-syne)] text-lg font-extrabold tracking-tight text-slate-900">
          {release.version}
        </h2>
        <p className="text-sm font-semibold text-slate-700">{release.title}</p>
        <p className="ml-auto text-xs font-medium text-slate-500">{release.date}</p>
      </header>

      <ul className="mt-3 space-y-2">
        {release.items.map((item) => (
          <li
            key={`${release.version}-${item.text}`}
            className="flex items-start gap-2 text-sm leading-snug text-slate-700"
          >
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden />
            <span className="flex-1">{item.text}</span>
            {hasStatus && item.status ? <StatusBadge status={item.status} /> : null}
          </li>
        ))}
      </ul>
    </article>
  );
}

export function VersionHistoryList() {
  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Aktuelle Version:{" "}
        <span className="font-semibold text-slate-900">{CURRENT_APP_VERSION}</span>
        . Nur für Admin sichtbar. Nach jeder Neuerung kurzen Eintrag ergänzen und
        Version anheben (
        <code className="rounded bg-white px-1 text-xs">version-history.ts</code>
        ).
      </p>

      {VERSION_HISTORY.map((release) => (
        <ReleaseCard
          key={release.version}
          release={release}
          isCurrent={release.version === CURRENT_APP_VERSION}
        />
      ))}
    </div>
  );
}
