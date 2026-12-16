import { NextResponse } from "next/server";
import { z } from "zod";
import { MARKET_COOKIE_NAME } from "@/services/geolocation";
import { getServerMarketPricing } from "@/config/markets";
import { getAvailableProvidersForMarket } from "@/services/payments";
import { getServerEnv } from "@/config/env";
import { detectCountryFromHeaders } from "@/services/geolocation";
import { resolveMarketFromCountry } from "@/config/markets";

const bodySchema = z.object({
  market: z.enum(["IN", "INTL", "auto"]),
});

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid market selection." }, { status: 400 });
  }

  const detectedCountry = detectCountryFromHeaders(request.headers);
  const env = getServerEnv();
  const isAuto = parsed.data.market === "auto";
  const resolvedMarket: "IN" | "INTL" =
    parsed.data.market === "auto"
      ? resolveMarketFromCountry(detectedCountry)
      : parsed.data.market;

  const response = NextResponse.json({
    detectedCountry,
    countryCode:
      detectedCountry !== "XX"
        ? detectedCountry
        : resolvedMarket === "IN"
          ? "IN"
          : "XX",
    market: resolvedMarket,
    isManualOverride: !isAuto,
    pricing: getServerMarketPricing(resolvedMarket),
    paymentsEnabled: env.paymentsEnabled,
    sandboxMode: env.paymentSandboxMode,
    availableProviders: getAvailableProvidersForMarket(resolvedMarket),
    adsEnabled: env.adsEnabled,
    adsenseClientId: env.adsEnabled ? env.adsenseClientId : "",
    adsenseSlots: env.adsEnabled
      ? env.adsenseSlots
      : { home: "", collections: "", preview: "" },
  });

  if (isAuto) {
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    response.cookies.set(MARKET_COOKIE_NAME, "", {
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 0,
    });
  } else {
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");
    response.cookies.set(MARKET_COOKIE_NAME, resolvedMarket, {
      httpOnly: false,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
  }

  return response;
}
