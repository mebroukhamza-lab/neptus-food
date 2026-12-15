export function numberLocale(locale: string) {
  // ar-MA keeps Latin digits, which Moroccan users expect for prices and quantities
  // Anything that is not a known language (a stray path like /favicon.ico) falls back to French
  return `${["fr", "en", "ar"].includes(locale) ? locale : "fr"}-MA`;
}

export function fmtQty(locale: string, value: number) {
  return new Intl.NumberFormat(numberLocale(locale), { maximumFractionDigits: 3 }).format(value);
}

export function fmtMoney(locale: string, value: number, currency: string) {
  const n = new Intl.NumberFormat(numberLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${n} ${currency}`;
}

export function fmtDate(locale: string, iso: string) {
  return new Intl.DateTimeFormat(numberLocale(locale), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Parses "1,5" and "1.5" alike. Returns null for empty or invalid input. */
export function parseNum(raw: FormDataEntryValue | null): number | null {
  if (raw === null) return null;
  const s = String(raw).trim().replace(",", ".");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Keeps digits only, so "+212 6 12-34-56-78" becomes "212612345678". */
export function cleanPhone(raw: FormDataEntryValue | null): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? digits : null;
}
