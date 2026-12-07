import { VideoForm } from "@/components/admin/VideoForm";
import { listVehicles } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Video anlegen",
};

export const instant = false;

async function NewVideoContent() {
  const vehicles = await listVehicles();
  return (
    <VideoForm
      vehicles={vehicles.map((v) => ({
        id: v.id,
        name: v.name,
        internal_number: v.internal_number,
        category: v.category,
      }))}
    />
  );
}

export default function NewVideoPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/videos"
          className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
        >
          ← Zurück zur Videothek
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          Video anlegen
        </h1>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <NewVideoContent />
      </Suspense>
    </div>
  );
}
