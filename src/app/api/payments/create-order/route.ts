import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { getServerEnv } from "@/config/env";
import {
  formatMoney,
  getPlanAmountMinor,
  getServerMarketPricing,
} from "@/config/markets";
import { checkRateLimit } from "@/lib/rate-limit";
import { randomToken } from "@/lib/crypto";
import { resolveRequestMarket } from "@/services/geolocation";
import { getPaymentAdapter } from "@/services/payments";
import { recordServerAnalyticsEvent } from "@/services/analytics-server";

const createOrderSchema = z.object({
  planType: z.enum(["standard", "single", "pack_3"]),
  provider: z.enum(["cashfree", "paypal", "manual_qr", "sandbox_test"]),
  idempotencyKey: z.string().min(8).max(120),
  collectionSlug: z.string().max(80).optional().nullable(),
  productCategory: z.string().max(40).optional().nullable(),
  style: z.enum(["cinematic", "fun"]).optional().nullable(),
  sessionId: z.string().max(64).optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "payment_create", 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  const env = getServerEnv();
  if (!env.paymentsEnabled) {
    return NextResponse.json(
      { error: "Premium payments are currently disabled on this deployment." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order parameters." }, { status: 400 });
  }

  // Idempotency check — return existing order if identical key already processed
  const [existing] = await db
    .select()
    .from(paymentOrders)
    .where(eq(paymentOrders.idempotencyKey, parsed.data.idempotencyKey))
    .limit(1);

  if (existing) {
    const meta = (existing.metadata ?? {}) as Record<string, unknown>;
    return NextResponse.json({
      orderId: existing.id,
      status: existing.status,
      provider: existing.provider,
      isSandbox: existing.isSandbox,
      amountMinor: existing.amountMinor,
      currency: existing.currency,
      amountFormatted: formatMoney(
        existing.amountMinor,
        existing.currency === "INR" ? "INR" : "USD"
      ),
      checkoutUrl: typeof meta.checkoutUrl === "string" ? meta.checkoutUrl : undefined,
      instructions:
        typeof meta.instructions === "string" ? meta.instructions : undefined,
      idempotentReplay: true,
    });
  }

  const geo = await resolveRequestMarket(request.headers);
  const adapter = getPaymentAdapter(parsed.data.provider);

  if (!adapter.isAvailableForMarket(geo.market)) {
    return NextResponse.json(
      {
        error: `Selected payment provider (${parsed.data.provider}) is not available for the ${geo.market} market.`,
      },
      { status: 400 }
    );
  }

  // Always compute price strictly on the server — never trust client amounts
  const pricing = getServerMarketPricing(geo.market);
  const amountMinor = getPlanAmountMinor(pricing, parsed.data.planType);
  const orderId = randomToken("csord", 12);
  const isSandbox =
    parsed.data.provider === "sandbox_test" ||
    (parsed.data.provider === "cashfree" && env.cashfree.environment === "sandbox") ||
    (parsed.data.provider === "paypal" && env.paypal.environment === "sandbox");

  const origin =
    request.headers.get("origin") ||
    env.publicSiteUrl ||
    "http://localhost:3000";

  let providerResult;
  try {
    providerResult = await adapter.createOrder({
      orderId,
      amountMinor,
      currency: pricing.currency,
      market: geo.market,
      planType: parsed.data.planType,
      returnUrl: `${origin.replace(/\/$/, "")}/checkout`,
      notifyUrl: `${env.publicSiteUrl}/api/payments/webhook/${parsed.data.provider}`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Payment provider could not create the order.",
      },
      { status: 502 }
    );
  }

  await db.insert(paymentOrders).values({
    id: orderId,
    idempotencyKey: parsed.data.idempotencyKey,
    market: geo.market,
    countryCode: geo.countryCode,
    provider: parsed.data.provider,
    isSandbox,
    planType: parsed.data.planType,
    currency: pricing.currency,
    amountMinor,
    status: providerResult.status,
    providerOrderId: providerResult.providerOrderId,
    collectionSlug: parsed.data.collectionSlug ?? null,
    productCategory: parsed.data.productCategory ?? null,
    style: parsed.data.style ?? null,
    metadata: {
      checkoutUrl: providerResult.checkoutUrl,
      paymentSessionId: providerResult.paymentSessionId,
      instructions: providerResult.instructions,
      detectedCountry: geo.detectedCountry,
      manualMarketOverride: geo.isManualOverride,
    },
  });

  await recordServerAnalyticsEvent({
    rawSessionId: parsed.data.sessionId || orderId,
    eventName: "checkout_started",
    countryCode: geo.countryCode,
    market: geo.market,
    collectionSlug: parsed.data.collectionSlug,
    productCategory: parsed.data.productCategory,
    style: parsed.data.style,
    path: "/checkout",
    metadata: {
      provider: parsed.data.provider,
      planType: parsed.data.planType,
      isSandbox,
    },
  });

  return NextResponse.json({
    orderId,
    status: providerResult.status,
    provider: parsed.data.provider,
    isSandbox,
    amountMinor,
    currency: pricing.currency,
    amountFormatted: formatMoney(amountMinor, pricing.currency),
    checkoutUrl: providerResult.checkoutUrl,
    paymentSessionId: providerResult.paymentSessionId,
    instructions: providerResult.instructions,
    idempotentReplay: false,
  });
}
