"use client";

import { Button } from "@/components/ui/Button";
import { youtubeEmbedUrl } from "@/lib/utils/youtube";
import { X } from "lucide-react";
import { useEffect } from "react";

export function VideoPlayerModal({
  open,
  title,
  youtubeId,
  onClose,
}: {
  open: boolean;
  title: string;
  youtubeId: string | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !youtubeId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Video schließen"
        className="absolute inset-0 bg-slate-900/70"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 className="text-base font-semibold leading-snug text-slate-900">{title}</h2>
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 shrink-0 px-0"
            onClick={onClose}
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="aspect-video w-full bg-slate-900">
          <iframe
            title={title}
            src={`${youtubeEmbedUrl(youtubeId)}?autoplay=1&rel=0`}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </div>
  );
}
