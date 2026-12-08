import { VideoList } from "@/components/admin/VideoList";
import { listVideos } from "@/lib/admin/data";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "YouTube-Videothek",
};

export const instant = false;

async function VideosContent() {
  const videos = await listVideos();
  return <VideoList videos={videos} />;
}

export default function AdminVideosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-syne)] text-2xl font-semibold tracking-tight">
          YouTube-Videothek
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Erklärvideos global, pro Mietklasse oder für Einzelfahrzeuge zuweisen.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        }
      >
        <VideosContent />
      </Suspense>
    </div>
  );
}
