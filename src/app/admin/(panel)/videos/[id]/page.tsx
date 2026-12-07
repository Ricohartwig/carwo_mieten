import { VideoForm } from "@/components/admin/VideoForm";
import { getVideo, listVehicles } from "@/lib/admin/data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Video bearbeiten",
};

export const instant = false;

async function EditVideoContent({ id }: { id: string }) {
  const [video, vehicles] = await Promise.all([getVideo(id), listVehicles()]);
  if (!video) notFound();

  const vehicleIds =
    video.video_vehicles?.map((vv) => vv.vehicle_id).filter(Boolean) ?? [];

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
          {video.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">Video bearbeiten</p>
      </div>
      <VideoForm
        video={{ ...video, vehicleIds }}
        vehicles={vehicles.map((v) => ({
          id: v.id,
          name: v.name,
          internal_number: v.internal_number,
          category: v.category,
        }))}
      />
    </div>
  );
}

export default async function EditVideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <EditVideoContent id={id} />
    </Suspense>
  );
}
