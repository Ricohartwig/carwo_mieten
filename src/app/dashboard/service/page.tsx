import { ServiceHome } from "@/components/renter/ServiceHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Service",
};

export const instant = false;

export default async function DashboardServicePage({
  searchParams,
}: PageProps<"/dashboard/service">) {
  const params = await searchParams;
  const tab = typeof params.tab === "string" ? params.tab : null;
  return <ServiceHome initialTab={tab} />;
}
