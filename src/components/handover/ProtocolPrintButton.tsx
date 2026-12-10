"use client";

export function ProtocolPrintButton({
  label = "Drucken / PDF",
}: {
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-11 rounded-xl bg-carwo-ink px-4 text-sm font-semibold text-white print:hidden"
    >
      {label}
    </button>
  );
}
