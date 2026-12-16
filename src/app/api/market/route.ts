import { NextResponse } from "next/server";
import { getServerEnv } from "@/config/env";
import { getServerMarketPricing } from "@/config/markets";
import { resolveRequestMarket } from "@/services/geolocation";
import { getAvailableProvidersForMarket } from "@/services/payments";
import type { MarketConfigResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const geo = await resolveRequestMarket(request.headers);
  const env = getServerEnv();
  const pricing = getServerMarketPricing(geo.market);
  const availableProviders = getAvailableProvidersForMarket(geo.market);

  const payload: MarketConfigResponse = {
    detectedCountry: geo.detectedCountry,
    countryCode: geo.countryCode,
    market: geo.market,
    isManualOverride: geo.isManualOverride,
    pricing,
    paymentsEnabled: env.paymentsEnabled,
    sandboxMode: env.paymentSandboxMode,
    availableProviders,
    adsEnabled: env.adsEnabled,
    adsenseClientId: env.adsEnabled ? env.adsenseClientId : "",
    adsenseSlots: env.adsEnabled
      ? env.adsenseSlots
      : { home: "", collections: "", preview: "" },
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store, private" },
  });
}
