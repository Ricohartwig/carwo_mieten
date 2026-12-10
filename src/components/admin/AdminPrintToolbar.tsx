"use client";

import { Button } from "@/components/ui/Button";
import { Printer } from "lucide-react";
import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
};

export function AdminPrintToolbar({
  title,
  description,
  backHref = "/admin/exports",
  backLabel = "Zurück zu Exporten",
}: Props) {
  return (
    <div className="print:hidden mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        {description ? (
          <p className="text-sm text-slate-600">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
        >
          {backLabel}
        </Link>
        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Drucken / PDF
        </Button>
      </div>
    </div>
  );
}
