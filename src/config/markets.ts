import type { CurrencyCode, MarketCode, MarketPricing, PlanType } from "@/types";

export const PACK_CREDITS = 3;

export const DEFAULT_PRICES_MINOR = {
  IN: {
    standard: 900, // ₹9.00
    single: 1900, // ₹19.00
    pack: 2900, // ₹29.00 (3 premium designs)
  },
  INTL: {
    standard: 99, // $0.99
    single: 150, // $1.50
    pack: 250, // $2.50 (3 premium designs)
  },
} as const;

export const MARKET_META: Record<
  MarketCode,
  {
    code: MarketCode;
    label: string;
    shortLabel: string;
    currency: CurrencyCode;
    symbol: string;
    locale: string;
    flag: string;
    paymentSummary: string;
  }
> = {
  IN: {
    code: "IN",
    label: "India (INR ₹)",
    shortLabel: "IN · ₹",
    currency: "INR",
    symbol: "₹",
    locale: "en-IN",
    flag: "IN",
    paymentSummary: "Domestic UPI / cards (when configured)",
  },
  INTL: {
    code: "INTL",
    label: "International (USD $)",
    shortLabel: "INTL · $",
    currency: "USD",
    symbol: "$",
    locale: "en-US",
    flag: "GL",
    paymentSummary: "International cards / PayPal (when configured)",
  },
};

export function formatMoney(amountMinor: number, currency: CurrencyCode): string {
  const major = amountMinor / 100;
  if (currency === "INR") {
    const isWhole = amountMinor % 100 === 0;
    return `₹${isWhole ? major.toFixed(0) : major.toFixed(2)}`;
  }
  return `$${major.toFixed(2)}`;
}

export function resolveMarketFromCountry(countryCode: string | null | undefined): MarketCode {
  if (!countryCode) {
    return process.env.DEFAULT_MARKET === "IN" ? "IN" : "INTL";
  }
  const normalized = countryCode.trim().toUpperCase();
  if (normalized === "IN") return "IN";
  if (normalized === "XX" || normalized === "T1" || normalized.length !== 2) {
    return process.env.DEFAULT_MARKET === "IN" ? "IN" : "INTL";
  }
  return "INTL";
}

function parseEnvMinor(val: string | undefined, fallback: number): number {
  if (!val) return fallback;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getServerMarketPricing(market: MarketCode): MarketPricing {
  const meta = MARKET_META[market];
  const singleMinor =
    market === "IN"
      ? parseEnvMinor(process.env.PRICE_IN_SINGLE_MINOR, DEFAULT_PRICES_MINOR.IN.single)
      : parseEnvMinor(process.env.PRICE_INTL_SINGLE_MINOR, DEFAULT_PRICES_MINOR.INTL.single);
  const standardMinor =
    market === "IN"
      ? parseEnvMinor(process.env.PRICE_IN_STANDARD_MINOR, DEFAULT_PRICES_MINOR.IN.standard)
      : parseEnvMinor(process.env.PRICE_INTL_STANDARD_MINOR, DEFAULT_PRICES_MINOR.INTL.standard);
  const packMinor =
    market === "IN"
      ? parseEnvMinor(process.env.PRICE_IN_PACK_MINOR, DEFAULT_PRICES_MINOR.IN.pack)
      : parseEnvMinor(process.env.PRICE_INTL_PACK_MINOR, DEFAULT_PRICES_MINOR.INTL.pack);

  return {
    market,
    currency: meta.currency,
    symbol: meta.symbol,
    standardMinor,
    standardFormatted: formatMoney(standardMinor, meta.currency),
    singleMinor,
    packMinor,
    singleFormatted: formatMoney(singleMinor, meta.currency),
    packFormatted: formatMoney(packMinor, meta.currency),
    packCredits: PACK_CREDITS,
  };
}

export function getPlanAmountMinor(pricing: MarketPricing, planType: PlanType): number {
  if (planType === "standard") return pricing.standardMinor;
  return planType === "pack_3" ? pricing.packMinor : pricing.singleMinor;
}

export function getPlanCredits(planType: PlanType): number {
  return planType === "pack_3" ? PACK_CREDITS : 1;
}

export const COUNTRY_NAMES: Record<string, string> = {
  IN: "India",
  US: "United States",
  GB: "United Kingdom",
  CA: "Canada",
  AU: "Australia",
  AE: "United Arab Emirates",
  SG: "Singapore",
  DE: "Germany",
  FR: "France",
  JP: "Japan",
  NL: "Netherlands",
  NZ: "New Zealand",
  MY: "Malaysia",
  XX: "Unknown / Local",
};

export function getCountryLabel(code: string): string {
  const upper = code.toUpperCase();
  return COUNTRY_NAMES[upper] || upper;
}
