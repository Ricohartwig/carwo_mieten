import { getMarketingSiteUrl } from "@/lib/marketing/site";
import type { MetadataRoute } from "next";

const PUBLIC_PATHS = [
  "/",
  "/camper-mieten-dresden",
  "/camper-mieten-leipzig",
  "/camper-mieten-chemnitz",
  "/camper-mieten-berlin",
  "/mietklassen",
  "/preise",
  "/standort",
  "/faq",
  "/buchen",
  "/impressum",
  "/datenschutz",
  "/agb",
] as const;

/**
 * Absolute URLs über NEXT_PUBLIC_APP_URL bzw. Vercel-Fallback.
 * Später nur Env auf carwo-camper.de umstellen – Pfade bleiben gleich.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getMarketingSiteUrl();
  const lastModified = new Date();

  return PUBLIC_PATHS.map((path) => ({
    url: `${origin}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency:
      path === "/" || path.startsWith("/camper") ? "weekly" : "monthly",
    priority: path === "/" || path === "/camper-mieten-dresden" ? 1 : 0.7,
  }));
}
