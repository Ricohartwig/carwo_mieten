import { StartHome } from "@/components/renter/StartHome";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Start",
};

export const instant = false;

const TAB_REDIRECTS: Record<string, string> = {
  videos: "/dashboard/videos",
  vehicle: "/dashboard/vehicle",
  camper: "/dashboard/vehicle",
  tips: "/dashboard/vehicle#cashback",
  service: "/dashboard/service",
  start: "/dashboard",
};

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const params = await searchParams;
  const tab = typeof params.tab === "string" ? params.tab : null;
  if (tab && TAB_REDIRECTS[tab] && TAB_REDIRECTS[tab] !== "/dashboard") {
    redirect(TAB_REDIRECTS[tab]);
  }

  return <StartHome />;
}
