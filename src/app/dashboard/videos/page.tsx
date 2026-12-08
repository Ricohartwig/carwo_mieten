import { VideosHome } from "@/components/renter/VideosHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Videos",
};

export const instant = false;

export default function DashboardVideosPage() {
  return <VideosHome />;
}
