"use client";

import { closeDamageReportAction } from "@/app/admin/(panel)/damage-reports/actions";
import { Button } from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  reportId: string;
  /** Geschlossener Vorgang → Button nur als Label. */
  closed?: boolean;
  label?: string;
  size?: "md" | "lg";
  onResult?: (message: string) => void;
};

/**
 * „Behoben“ nur nach Checkbox-Bestätigung: Rechnung an Kunden ausgestellt.
 */
export function CloseDamageButton({
  reportId,
  closed = false,
  label = "Behoben + Werkstatt-Mail",
  size = "md",
  onResult,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [invoiceConfirmed, setInvoiceConfirmed] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (closed) {
    return (
      <Button type="button" size={size} variant="secondary" disabled>
        Behoben
      </Button>
    );
  }

  if (!open) {
    return (
      <Button
        type="button"
        size={size}
        disabled={pending}
        onClick={() => {
          setOpen(true);
          setInvoiceConfirmed(false);
          setLocalError(null);
        }}
      >
        {label}
      </Button>
    );
  }

  return (
    <div className="w-full max-w-md space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-3">
      <div className="flex items-start gap-2 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Achtung:</strong> Ein Schaden darf erst als behoben
          abgeschlossen werden, wenn dem Kunden eine{" "}
          <strong>Rechnung über den Schaden</strong> ausgestellt wurde.
        </p>
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-white px-3 py-2.5 text-sm text-slate-900">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 accent-amber-500"
          checked={invoiceConfirmed}
          disabled={pending}
          onChange={(e) => {
            setInvoiceConfirmed(e.target.checked);
            setLocalError(null);
          }}
        />
        <span>
          Ich bestätige: Dem Kunden wurde eine Schadenrechnung ausgestellt.
        </span>
      </label>
      {localError ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {localError}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size={size}
          disabled={pending}
          onClick={() => {
            if (!invoiceConfirmed) {
              setLocalError(
                "Bitte bestätigen, dass die Schadenrechnung ausgestellt wurde.",
              );
              return;
            }
            startTransition(async () => {
              const result = await closeDamageReportAction(reportId, {
                invoiceConfirmed: true,
              });
              const message = result.success ?? result.error ?? null;
              if (result.error) {
                setLocalError(result.error);
              } else {
                setOpen(false);
                setInvoiceConfirmed(false);
                setLocalError(null);
                if (message) onResult?.(message);
                router.refresh();
              }
            });
          }}
        >
          {pending ? "Schließe…" : "Jetzt abschließen"}
        </Button>
        <Button
          type="button"
          size={size}
          variant="secondary"
          disabled={pending}
          onClick={() => {
            setOpen(false);
            setInvoiceConfirmed(false);
            setLocalError(null);
          }}
        >
          Abbrechen
        </Button>
      </div>
    </div>
  );
}
