import { resolveAppOrigin } from "@/lib/utils/app-url";

/** Fallback solange carwo-camper.de noch nicht umgestellt ist. */
export const MARKETING_SITE_FALLBACK =
  "https://carwomietapp.vercel.app" as const;

export function getMarketingSiteUrl(): string {
  return resolveAppOrigin() || MARKETING_SITE_FALLBACK;
}

export const MARKETING_NAV = [
  { href: "/mietklassen", label: "Camper" },
  { href: "/preise", label: "Preise" },
  { href: "/standort", label: "Standort" },
  { href: "/faq", label: "FAQ" },
] as const;

export const MARKETING_CTA = {
  href: "/buchen",
  label: "Camper mieten",
} as const;

export const MARKETING_CONTACT = {
  email: "service@carwo.de",
  phoneDisplay: "+49 351 27090660",
  phoneTel: "+4935127090660",
  addressLine1: "Am Galgenberg 46",
  addressLine2: "01257 Dresden",
} as const;

export const EXTERNAL_LEGAL = {
  agb: "https://carwo.de/agb",
  datenschutz: "https://carwo.de/datenschutz",
} as const;
