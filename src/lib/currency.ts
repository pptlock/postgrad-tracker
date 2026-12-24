export const SUPPORTED_CURRENCIES = [
  { code: "VND", name: "Vietnamese Dong", symbol: "₫" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
  { code: "KRW", name: "South Korean Won", symbol: "₩" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr" },
  { code: "TWD", name: "Taiwan Dollar", symbol: "NT$" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$" },
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number]["code"];

/**
 * Fallback exchange rates: 1 unit of currency = X VND.
 * Used if live exchange-rate API is unreachable.
 */
export const FALLBACK_VND_RATES: Record<string, number> = {
  VND: 1,
  USD: 25450,
  EUR: 26700,
  GBP: 32000,
  JPY: 165,
  KRW: 17.6,
  AUD: 16000,
  CAD: 17800,
  SGD: 18800,
  CHF: 28500,
  SEK: 2320,
  TWD: 780,
  CNY: 3490,
  HKD: 3270,
  NZD: 14500,
};

let cachedRates: { ratesToVnd: Record<string, number>; fetchedAt: number } | null =
  null;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

export async function getVndRates(): Promise<{
  ratesToVnd: Record<string, number>;
  source: "live" | "fallback";
}> {
  if (cachedRates && Date.now() - cachedRates.fetchedAt < SIX_HOURS_MS) {
    return { ratesToVnd: cachedRates.ratesToVnd, source: "live" };
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/VND", {
      next: { revalidate: 21600 },
    });
    if (!res.ok) throw new Error(`Rate API status ${res.status}`);
    const data = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };
    if (data.result === "success" && data.rates) {
      const ratesToVnd: Record<string, number> = { VND: 1 };
      for (const { code } of SUPPORTED_CURRENCIES) {
        if (code === "VND") continue;
        const perVnd = data.rates[code];
        if (perVnd && perVnd > 0) {
          ratesToVnd[code] = 1 / perVnd;
        } else {
          ratesToVnd[code] = FALLBACK_VND_RATES[code] ?? 1;
        }
      }
      cachedRates = { ratesToVnd, fetchedAt: Date.now() };
      return { ratesToVnd, source: "live" };
    }
  } catch {
    // Fall back silently to static rates
  }

  return { ratesToVnd: FALLBACK_VND_RATES, source: "fallback" };
}

export function convertToVnd(
  amount: number | null | undefined,
  currency: string,
  ratesToVnd: Record<string, number> = FALLBACK_VND_RATES
): number | null {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return null;
  }
  const rate = ratesToVnd[currency.toUpperCase()] ?? FALLBACK_VND_RATES[currency.toUpperCase()];
  if (!rate) return null;
  return Math.round(amount * rate);
}

export function formatVnd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "—";
  }
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function formatOriginalCurrency(
  amount: number | null | undefined,
  currency: string
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "—";
  }
  const found = SUPPORTED_CURRENCIES.find((c) => c.code === currency);
  const symbol = found?.symbol ?? currency;
  if (currency === "VND") {
    return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
  }
  return `${symbol}${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currency}`;
}
