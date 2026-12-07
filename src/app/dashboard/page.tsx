import { RenterDashboard } from "@/components/renter/RenterDashboard";
import { getRenterDashboardData } from "@/lib/data/renter";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const instant = false;

function DashboardFallback() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-4 py-8">
      <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-4 h-4 w-48 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 aspect-[16/10] animate-pulse rounded-2xl bg-slate-200" />
      <div className="mt-4 grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

async function DashboardContent() {
  const data = await getRenterDashboardData();
  if (!data) {
    redirect("/login");
  }
  return <RenterDashboard data={data} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
