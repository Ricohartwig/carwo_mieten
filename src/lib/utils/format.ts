const euroFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatEuro(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "–";
  return euroFormatter.format(value);
}

export function formatDateDe(value: string | Date | null | undefined): string {
  if (!value) return "–";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "–";
  return dateFormatter.format(date);
}

export function formatCm(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} cm`;
}

export function formatKg(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} kg`;
}

export function formatLiters(value: number | null | undefined): string {
  if (value == null) return "–";
  return `${value} l`;
}
