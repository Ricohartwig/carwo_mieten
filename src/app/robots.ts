import { getMarketingSiteUrl } from "@/lib/marketing/site";
import type { MetadataRoute } from "next";

/**
 * Domain-agnostisch (Vercel jetzt, carwo-camper.de später via Env).
 */
export default function robots(): MetadataRoute.Robots {
  const origin = getMarketingSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/dashboard", "/dashboard/", "/offline"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
