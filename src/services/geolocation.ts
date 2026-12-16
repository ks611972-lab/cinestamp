import { cookies, headers } from "next/headers";
import { resolveMarketFromCountry } from "@/config/markets";
import type { MarketCode } from "@/types";

export const MARKET_COOKIE_NAME = "cs_market_pref";

export interface GeoDetectionResult {
  detectedCountry: string;
  countryCode: string;
  market: MarketCode;
  isManualOverride: boolean;
}

function normalizeCountryCode(raw: string | null | undefined): string {
  if (!raw) return "XX";
  const cleaned = raw.trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(cleaned)) return cleaned;
  return "XX";
}

/**
 * Server-side country detection reading Cloudflare IP Geolocation (`cf-ipcountry`)
 * and standard proxy fallbacks (`x-vercel-ip-country`, `x-country-code`).
 * Never uses browser GPS permissions and never records full IP addresses.
 */
export function detectCountryFromHeaders(hdrs: Headers): string {
  const cfCountry = hdrs.get("cf-ipcountry");
  if (cfCountry) return normalizeCountryCode(cfCountry);

  const vercelCountry = hdrs.get("x-vercel-ip-country");
  if (vercelCountry) return normalizeCountryCode(vercelCountry);

  const genericCountry = hdrs.get("x-country-code");
  if (genericCountry) return normalizeCountryCode(genericCountry);

  return "XX";
}

export async function resolveRequestMarket(
  reqHeaders?: Headers,
  manualCookieOverride?: string | null
): Promise<GeoDetectionResult> {
  const hdrs = reqHeaders ?? (await headers());
  const detectedCountry = detectCountryFromHeaders(hdrs);

  let pref = manualCookieOverride;
  if (pref === undefined) {
    const cookieStore = await cookies();
    pref = cookieStore.get(MARKET_COOKIE_NAME)?.value ?? null;
  }

  if (pref === "IN" || pref === "INTL") {
    return {
      detectedCountry,
      countryCode: detectedCountry !== "XX" ? detectedCountry : pref === "IN" ? "IN" : "XX",
      market: pref,
      isManualOverride: true,
    };
  }

  const market = resolveMarketFromCountry(detectedCountry);
  return {
    detectedCountry,
    countryCode: detectedCountry,
    market,
    isManualOverride: false,
  };
}
