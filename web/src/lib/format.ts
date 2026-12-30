export type DrugFormType = "pen" | "vial_4pack";

export interface DrugPriceItem {
  id: string;
  brand: string;
  shortLabel: string;
  label: string;
  formType: DrugFormType;
  formLabel: string;
  dosesPerBox: number;
  priceTry: number;
  sgkCoverageTry: number;
  notes: string;
}

export interface PricesPayload {
  currency: "TRY";
  sgkCoverageDefaultTry: number;
  updatedAt: string;
  sourceNote: string;
  items: DrugPriceItem[];
}

export function formatTRY(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatTRYCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `%${new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe)}`;
}

export function formatNumberTR(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatPriceCheckDate(isoOrDate: string): string {
  if (!isoOrDate) return "—";
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}
