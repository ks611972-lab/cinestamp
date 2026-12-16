import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { getPaymentAdapter } from "@/services/payments";
import {
  ENTITLEMENT_COOKIE_NAME,
  issueEntitlementForOrder,
} from "@/services/payments/entitlements";
import { recordServerAnalyticsEvent } from "@/services/analytics-server";
import type { CurrencyCode, MarketCode, PaymentProviderId } from "@/types";

const verifySchema = z.object({
  orderId: z.string().min(6).max(80),
  sandboxOutcome: z.enum(["paid", "failed"]).optional(),
  sessionId: z.string().max(64).optional(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "payment_verify", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many verification attempts." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification request." }, { status: 400 });
  }

  const [order] = await db
    .select()
    .from(paymentOrders)
    .where(eq(paymentOrders.id, parsed.data.orderId))
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  // If already verified paid (e.g., via webhook), issue/rebind entitlement cookie safely
  if (order.status === "paid") {
    const issued = await issueEntitlementForOrder(order.id);
    const res = NextResponse.json({
      verified: true,
      status: "paid",
      orderId: order.id,
      isSandbox: order.isSandbox,
    });
    res.cookies.set(ENTITLEMENT_COOKIE_NAME, issued.rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
    return res;
  }

  const adapter = getPaymentAdapter(order.provider as PaymentProviderId);
  const result = await adapter.verifyPayment({
    orderId: order.id,
    providerOrderId: order.providerOrderId,
    providerPaymentId: order.providerPaymentId,
    expectedAmountMinor: order.amountMinor,
    expectedCurrency: (order.currency === "INR" ? "INR" : "USD") as CurrencyCode,
    sandboxOutcome:
      order.provider === "sandbox_test" ? parsed.data.sandboxOutcome : undefined,
  });

  if (result.verified && result.status === "paid") {
    await db
      .update(paymentOrders)
      .set({
        status: "paid",
        providerPaymentId: result.providerPaymentId ?? order.providerPaymentId,
        verifiedAt: new Date(),
        verifiedBy: `${order.provider}:verify`,
        updatedAt: new Date(),
      })
      .where(eq(paymentOrders.id, order.id));

    const issued = await issueEntitlementForOrder(order.id);

    await recordServerAnalyticsEvent({
      rawSessionId: parsed.data.sessionId || order.id,
      eventName: "payment_succeeded",
      countryCode: order.countryCode,
      market: (order.market === "IN" ? "IN" : "INTL") as MarketCode,
      collectionSlug: order.collectionSlug,
      productCategory: order.productCategory,
      style: order.style,
      path: "/checkout",
      metadata: {
        provider: order.provider,
        planType: order.planType,
        isSandbox: order.isSandbox,
        amountMinor: order.amountMinor,
        currency: order.currency,
      },
    });

    const res = NextResponse.json({
      verified: true,
      status: "paid",
      orderId: order.id,
      isSandbox: order.isSandbox,
    });
    res.cookies.set(ENTITLEMENT_COOKIE_NAME, issued.rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
    return res;
  }

  if (result.status === "failed") {
    await db
      .update(paymentOrders)
      .set({
        status: "failed",
        failureReason: result.failureReason ?? "Payment verification failed.",
        updatedAt: new Date(),
      })
      .where(eq(paymentOrders.id, order.id));

    await recordServerAnalyticsEvent({
      rawSessionId: parsed.data.sessionId || order.id,
      eventName: "payment_failed",
      countryCode: order.countryCode,
      market: (order.market === "IN" ? "IN" : "INTL") as MarketCode,
      collectionSlug: order.collectionSlug,
      productCategory: order.productCategory,
      style: order.style,
      path: "/checkout",
      metadata: { provider: order.provider, isSandbox: order.isSandbox },
    });
  }

  return NextResponse.json({
    verified: false,
    status: result.status,
    orderId: order.id,
    message:
      result.failureReason ||
      (result.status === "pending"
        ? "Payment is still pending confirmation."
        : "Payment could not be verified."),
  });
}
