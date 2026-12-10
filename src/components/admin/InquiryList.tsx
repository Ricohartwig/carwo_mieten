"use client";

import {
  deleteInquiryAction,
  updateInquiryStatusAction,
} from "@/app/admin/(panel)/inquiries/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { InquiryWithRelations } from "@/lib/admin/data";
import { cn } from "@/lib/utils/cn";
import {
  formatDateDe,
  formatEuro,
  inquiryStatusLabel,
  inquiryStatusTone,
  inquiryTypeLabel,
} from "@/lib/utils/format";
import type { InquiryStatus, InquiryType } from "@/types/database";
import { Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";

type StatusFilter = "Alle" | InquiryStatus;
type TypeFilter = "Alle" | InquiryType;

const STATUS_FILTERS: StatusFilter[] = [
  "Alle",
  "neu",
  "in_bearbeitung",
  "erledigt",
];

const TYPE_FILTERS: TypeFilter[] = ["Alle", "purchase", "extension"];

const STATUS_ACTIONS: InquiryStatus[] = [
  "neu",
  "in_bearbeitung",
  "erledigt",
];

type Props = {
  inquiries: InquiryWithRelations[];
};

export function InquiryList({ inquiries }: Props) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Alle");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("Alle");
  const [pendingDelete, setPendingDelete] =
    useState<InquiryWithRelations | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(() => {
    const byStatus = {
      Alle: inquiries.length,
      neu: 0,
      in_bearbeitung: 0,
      erledigt: 0,
    };
    for (const item of inquiries) {
      byStatus[item.status] += 1;
    }
    return byStatus;
  }, [inquiries]);

  const filtered = useMemo(() => {
    return inquiries.filter((item) => {
      if (statusFilter !== "Alle" && item.status !== statusFilter) return false;
      if (typeFilter !== "Alle" && item.inquiry_type !== typeFilter) return false;
      return true;
    });
  }, [inquiries, statusFilter, typeFilter]);

  function setStatus(id: string, status: InquiryStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateInquiryStatusAction(id, status);
      if (result.error) setError(result.error);
    });
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteInquiryAction(pendingDelete.id);
      if (result.error) {
        setError(result.error);
        return;
      }
      setPendingDelete(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full px-3 text-xs font-semibold",
                statusFilter === filter
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200",
              )}
            >
              {filter === "Alle" ? "Alle Status" : inquiryStatusLabel(filter)}
              <span className="ml-1.5 opacity-70">({counts[filter]})</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {TYPE_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setTypeFilter(filter)}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full px-3 text-xs font-semibold",
                typeFilter === filter
                  ? "bg-amber-500 text-slate-900"
                  : "bg-white text-slate-700 ring-1 ring-slate-200",
              )}
            >
              {filter === "Alle" ? "Alle Typen" : inquiryTypeLabel(filter)}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
          <p className="text-sm font-semibold text-slate-800">Keine Anfragen</p>
          <p className="mt-1 text-sm text-slate-500">
            Passe die Filter an oder warte auf neue Mieter-Anfragen.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((inquiry) => {
            const booking = inquiry.bookings;
            const vehicle = inquiry.vehicles;
            return (
              <li
                key={inquiry.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={inquiryStatusTone(inquiry.status)}>
                        {inquiryStatusLabel(inquiry.status)}
                      </Badge>
                      <Badge tone="accent">
                        {inquiryTypeLabel(inquiry.inquiry_type)}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {formatDateDe(inquiry.created_at.slice(0, 10))}
                      </span>
                    </div>
                    <div>
                      <p className="text-base font-semibold text-slate-900">
                        {booking?.customer_name ?? "Unbekannter Mieter"}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {booking?.booking_number ?? "–"}
                        {vehicle
                          ? ` · ${vehicle.name}${
                              vehicle.internal_number
                                ? ` (${vehicle.internal_number})`
                                : ""
                            }`
                          : ""}
                      </p>
                    </div>
                    <dl className="grid gap-1 text-sm text-slate-700 sm:grid-cols-2">
                      {inquiry.desired_end_date ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Wunschende
                          </dt>
                          <dd>{formatDateDe(inquiry.desired_end_date)}</dd>
                        </div>
                      ) : null}
                      {inquiry.inquiry_type === "purchase" &&
                      inquiry.calculated_cashback != null ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Berechneter Cashback
                          </dt>
                          <dd className="font-semibold text-emerald-700">
                            {formatEuro(inquiry.calculated_cashback)}
                          </dd>
                        </div>
                      ) : null}
                      {inquiry.inquiry_type === "extension" &&
                      inquiry.calculated_cashback != null ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Sofortpreis (Anfrage)
                          </dt>
                          <dd className="font-semibold text-emerald-700">
                            {formatEuro(inquiry.calculated_cashback)}
                          </dd>
                        </div>
                      ) : null}
                      {inquiry.inquiry_type === "purchase" &&
                      inquiry.callback_preferred_time ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Rückruf-Zeitfenster
                          </dt>
                          <dd>{inquiry.callback_preferred_time}</dd>
                        </div>
                      ) : null}
                      {inquiry.customer_phone ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Telefon
                          </dt>
                          <dd>
                            <a
                              className="font-medium text-slate-900 underline-offset-2 hover:underline"
                              href={`tel:${inquiry.customer_phone}`}
                            >
                              {inquiry.customer_phone}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      {inquiry.customer_email ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            E-Mail
                          </dt>
                          <dd>
                            <a
                              className="font-medium text-slate-900 underline-offset-2 hover:underline"
                              href={`mailto:${inquiry.customer_email}`}
                            >
                              {inquiry.customer_email}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      {booking ? (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Mietzeitraum
                          </dt>
                          <dd>
                            {formatDateDe(booking.start_date)} –{" "}
                            {formatDateDe(booking.end_date)}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                    {inquiry.message ? (
                      <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        {inquiry.message}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11 min-w-11 px-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    aria-label="Anfrage löschen"
                    onClick={() => setPendingDelete(inquiry)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {STATUS_ACTIONS.map((status) => (
                    <Button
                      key={status}
                      type="button"
                      size="md"
                      variant={inquiry.status === status ? "primary" : "secondary"}
                      disabled={isPending || inquiry.status === status}
                      onClick={() => setStatus(inquiry.id, status)}
                    >
                      {inquiryStatusLabel(status)}
                    </Button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Anfrage löschen?"
      >
        <p className="text-sm text-slate-600">
          Die Anfrage von{" "}
          <strong>{pendingDelete?.bookings?.customer_name ?? "diesem Mieter"}</strong>{" "}
          wird unwiderruflich entfernt.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="danger"
            disabled={isPending}
            onClick={confirmDelete}
          >
            {isPending ? "Löschen…" : "Endgültig löschen"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={() => setPendingDelete(null)}
          >
            Abbrechen
          </Button>
        </div>
      </Modal>
    </div>
  );
}
