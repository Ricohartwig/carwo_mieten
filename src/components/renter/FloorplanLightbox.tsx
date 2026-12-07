"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

export function FloorplanLightbox({
  urls,
  openIndex,
  onClose,
}: {
  urls: string[];
  openIndex: number | null;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const open = openIndex != null && openIndex >= 0 && openIndex < urls.length;
  const url = open ? urls[openIndex]! : null;

  useEffect(() => {
    if (!open) return;
    setZoom(1);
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
  }, [open, openIndex, onClose]);

  if (!open || !url) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/95">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm font-semibold text-white">
          Grundriss {openIndex! + 1} / {urls.length}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 px-0 text-white hover:bg-white/10"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            aria-label="Verkleinern"
          >
            <Minus className="h-5 w-5" />
          </Button>
          <span className="min-w-12 text-center text-xs font-semibold text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 px-0 text-white hover:bg-white/10"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            aria-label="Vergrößern"
          >
            <Plus className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            className="min-h-11 min-w-11 px-0 text-white hover:bg-white/10"
            onClick={onClose}
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="relative flex-1 overflow-auto overscroll-contain px-3 pb-6">
        <div className="flex min-h-full min-w-full items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={`Grundriss ${openIndex! + 1}`}
            className={cn(
              "max-w-none origin-center rounded-lg bg-white shadow-2xl transition-transform duration-200",
            )}
            style={{
              width: `${zoom * 100}%`,
              maxWidth: zoom === 1 ? "100%" : undefined,
            }}
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
