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
    default: "CarWo Dresden – Mein Camper",
    template: "%s · CarWo Camper",
  },
  description:
    "Digitaler Fahrzeug-Guide, Erklärvideos & Service für deine CarWo Vermietung in Dresden.",
  applicationName: "CarWo Camper",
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
