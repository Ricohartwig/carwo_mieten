import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CarWo Dresden – Mein Camper",
    short_name: "CarWo Camper",
    description:
      "Digitaler Fahrzeug-Guide, Erklärvideos & Service für deine CarWo Vermietung",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#111827",
    theme_color: "#111827",
    lang: "de",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
