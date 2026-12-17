import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  ENTITLEMENT_COOKIE_NAME,
  getEntitlementFromCookie,
  redeemEntitlementCredit,
} from "@/services/payments/entitlements";
import { resolveRequestMarket } from "@/services/geolocation";
import { recordServerAnalyticsEvent } from "@/services/analytics-server";

const redeemSchema = z.object({
  productCategory: z.enum([
    "survivor-id",
    "movie-night-wrapped",
    "last-squad-standing",
    "classified-report",
  ]),
  style: z.enum(["cinematic", "fun"]),
  format: z.enum(["png", "webp"]).default("png"),
  collectionSlug: z.string().max(80).optional().nullable(),
  sessionId: z.string().max(64).optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "redeem", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many export attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid export request." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ENTITLEMENT_COOKIE_NAME)?.value;
  if (!rawToken) {
    return NextResponse.json(
      { error: "No active premium pass found." },
      { status: 401 }
    );
  }

  const pass = await getEntitlementFromCookie();
  const exportTier = pass.planType === "standard" ? "standard" : "premium";

  const result = await redeemEntitlementCredit({
    rawToken,
    productCategory: parsed.data.productCategory,
    style: parsed.data.style,
    format: parsed.data.format,
    collectionSlug: parsed.data.collectionSlug,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.reason || "Unable to redeem export credit." },
      { status: 403 }
    );
  }

  const geo = await resolveRequestMarket(request.headers);
  await recordServerAnalyticsEvent({
    rawSessionId: parsed.data.sessionId || rawToken.slice(0, 16),
    eventName: "download_premium",
    countryCode: geo.countryCode,
    market: geo.market,
    collectionSlug: parsed.data.collectionSlug,
    productCategory: parsed.data.productCategory,
    style: parsed.data.style,
    path: "/preview",
    metadata: { format: parsed.data.format },
  });

  return NextResponse.json({
    ok: true,
    exportTier,
    remainingCredits: result.remainingCredits,
  });
}
