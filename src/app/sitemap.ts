import { MARKETING_CLASS_PAGES } from "@/lib/marketing/mietklassen";
import { getMarketingSiteUrl } from "@/lib/marketing/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getMarketingSiteUrl();
  /** Festes Datum – kein `new Date()` beim Prerender (Next Cache Components). */
  const lastModified = "2026-12-11";

  const staticPaths = [
    "",
    "/camper-mieten-dresden",
    "/camper-mieten-leipzig",
    "/camper-mieten-chemnitz",
    "/camper-mieten-berlin",
    "/preise",
    "/standort",
    "/faq",
    "/mietklassen",
    "/buchen",
    "/impressum",
    "/datenschutz",
    "/agb",
  ];

  const classPaths = MARKETING_CLASS_PAGES.map(
    (page) => `/mietklassen/${page.slug}`,
  );

  return [...staticPaths, ...classPaths].map((path, index) => ({
    url: `${site}${path}`,
    lastModified,
    changeFrequency: path === "" || path === "/buchen" ? "weekly" : "monthly",
    priority:
      path === ""
        ? 1
        : path === "/camper-mieten-dresden" || path === "/buchen"
          ? 0.9
          : index < 10
            ? 0.7
            : 0.5,
  }));
}
