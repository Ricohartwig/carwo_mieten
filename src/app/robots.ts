import { getMarketingSiteUrl } from "@/lib/marketing/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const site = getMarketingSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/dashboard",
        "/dashboard/",
        "/login",
        "/offline",
      ],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
