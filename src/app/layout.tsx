import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Camper mieten Dresden | CarWo",
    template: "%s · CarWo Camper",
  },
  description:
    "Camper und Wohnmobile mieten in Dresden bei CarWo am Galgenberg – Verfügbarkeit prüfen, online anfragen, digitaler Guide für unterwegs.",
  applicationName: "CarWo Camper",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
      "https://carwomietapp.vercel.app",
  ),
  keywords: [
    "Camper mieten Dresden",
    "Wohnmobil mieten Dresden",
    "Campervan mieten Dresden",
    "CarWo",
    "Camperverleih Sachsen",
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CarWo Camper",
  },
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#111827",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-carwo-bg font-sans text-carwo-ink">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
