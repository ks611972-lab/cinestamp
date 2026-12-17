import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentOrders, webhookEvents } from "@/db/schema";
import { randomToken, sha256Hex } from "@/lib/crypto";
import { verifyCashfreeWebhookSignature } from "@/services/payments/cashfree";
import { verifyPayPalWebhookSignature } from "@/services/payments/paypal";
import { issueEntitlementForOrder } from "@/services/payments/entitlements";

export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  if (provider !== "cashfree" && provider !== "paypal") {
    return NextResponse.json({ error: "Unsupported provider." }, { status: 404 });
  }

  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 512_000) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  let parsedPayload: Record<string, unknown>;
  try {
    parsedPayload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Malformed JSON." }, { status: 400 });
  }

  let signatureValid = false;
  let externalEventId = "";
  let eventType = "unknown";
  let orderId: string | null = null;
  let isPaidEvent = false;
  let isFailedEvent = false;
  let providerPaymentId: string | null = null;

  if (provider === "cashfree") {
    signatureValid = verifyCashfreeWebhookSignature(
      rawBody,
      request.headers.get("x-webhook-timestamp"),
      request.headers.get("x-webhook-signature")
    );
    const data = (parsedPayload.data ?? {}) as Record<string, unknown>;
    const order = (data.order ?? {}) as Record<string, unknown>;
    const payment = (data.payment ?? {}) as Record<string, unknown>;
    eventType = String(parsedPayload.type ?? "unknown");
    orderId = typeof order.order_id === "string" ? order.order_id : null;
    providerPaymentId = payment.cf_payment_id ? String(payment.cf_payment_id) : null;
    externalEventId =
      request.headers.get("x-webhook-id") ||
      `cf_${eventType}_${orderId ?? "none"}_${sha256Hex(rawBody).slice(0, 16)}`;
    isPaidEvent = eventType === "PAYMENT_SUCCESS_WEBHOOK";
    isFailedEvent =
      eventType === "PAYMENT_FAILED_WEBHOOK" ||
      eventType === "PAYMENT_USER_DROPPED_WEBHOOK";
  } else {
    signatureValid = await verifyPayPalWebhookSignature(request.headers, rawBody);
    const resource = (parsedPayload.resource ?? {}) as Record<string, unknown>;
    eventType = String(parsedPayload.event_type ?? "unknown");
    externalEventId =
      typeof parsedPayload.id === "string"
        ? parsedPayload.id
        : `pp_${sha256Hex(rawBody).slice(0, 20)}`;
    orderId =
      typeof resource.custom_id === "string"
        ? resource.custom_id
        : typeof resource.invoice_id === "string"
          ? resource.invoice_id
          : null;
    providerPaymentId = typeof resource.id === "string" ? resource.id : null;
    isPaidEvent = eventType === "PAYMENT.CAPTURE.COMPLETED";
    isFailedEvent =
      eventType === "PAYMENT.CAPTURE.DENIED" ||
      eventType === "PAYMENT.CAPTURE.DECLINED";
  }

  // Strictly reject invalid webhook signatures
  if (!signatureValid) {
    await db
      .insert(webhookEvents)
      .values({
        id: randomToken("wh", 10),
        provider,
        externalEventId: `invalid_${randomToken("evt", 8)}`,
        eventType,
        orderId,
        signatureValid: false,
        processed: false,
        payload: { rejected: true, eventType },
      })
      .onConflictDoNothing();
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  // Idempotent event storage
  const [inserted] = await db
    .insert(webhookEvents)
    .values({
      id: randomToken("wh", 10),
      provider,
      externalEventId,
      eventType,
      orderId,
      signatureValid: true,
      processed: false,
      payload: parsedPayload,
    })
    .onConflictDoNothing({ target: webhookEvents.externalEventId })
    .returning({ id: webhookEvents.id });

  if (!inserted) {
    const [prior] = await db
      .select()
      .from(webhookEvents)
      .where(eq(webhookEvents.externalEventId, externalEventId))
      .limit(1);
    // A retry of an event that failed midway must still be processed
    if (!prior || prior.processed) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
  }

  if (orderId) {
    const [existingOrder] = await db
      .select()
      .from(paymentOrders)
      .where(eq(paymentOrders.id, orderId))
      .limit(1);

    if (existingOrder) {
      // Cashfree events must match the amount and currency we asked for
      const cfOrder = (parsedPayload.data as { order?: Record<string, unknown> } | undefined)?.order;
      const amountMatches =
        provider !== "cashfree" ||
        (Math.round(Number(cfOrder?.order_amount) * 100) === existingOrder.amountMinor &&
          cfOrder?.order_currency === existingOrder.currency);

      if (isPaidEvent && amountMatches && existingOrder.status !== "paid") {
        await db
          .update(paymentOrders)
          .set({
            status: "paid",
            providerPaymentId: providerPaymentId ?? existingOrder.providerPaymentId,
            verifiedAt: new Date(),
            verifiedBy: `${provider}:webhook`,
            updatedAt: new Date(),
          })
          .where(eq(paymentOrders.id, existingOrder.id));
        await issueEntitlementForOrder(existingOrder.id);
      } else if (isFailedEvent && existingOrder.status !== "paid") {
        await db
          .update(paymentOrders)
          .set({
            status: "failed",
            failureReason: eventType,
            updatedAt: new Date(),
          })
          .where(eq(paymentOrders.id, existingOrder.id));
      }
    }
  }

  await db
    .update(webhookEvents)
    .set({ processed: true })
    .where(eq(webhookEvents.externalEventId, externalEventId));

  return NextResponse.json({ ok: true });
}
