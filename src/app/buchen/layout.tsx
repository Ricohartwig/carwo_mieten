import type { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: "Camper mieten",
  description:
    "CarWo Vermietung Dresden – Mietklasse wählen, Zeitraum prüfen und Anfrage senden.",
};

export default function BuchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
