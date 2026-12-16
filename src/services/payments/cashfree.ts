import { getServerEnv } from "@/config/env";
import { hmacSha256Base64, safeEqual } from "@/lib/crypto";
import type {
  CreateProviderOrderInput,
  CreateProviderOrderResult,
  PaymentAdapter,
  VerifyProviderPaymentInput,
  VerifyProviderPaymentResult,
} from "./types";
import type { MarketCode } from "@/types";

const CASHFREE_API_VERSION = "2023-08-01";

export const cashfreeAdapter: PaymentAdapter = {
  id: "cashfree",

  isAvailableForMarket(market: MarketCode): boolean {
    const env = getServerEnv();
    if (!env.paymentsEnabled || !env.cashfree.configured) return false;
    if (market === "IN") return true;
    return env.cashfree.intlEnabled;
  },

  async createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult> {
    const { cashfree } = getServerEnv();
    if (!cashfree.configured) {
      throw new Error("Cashfree credentials are not configured.");
    }

    const amountMajor = Number((input.amountMinor / 100).toFixed(2));
    const response = await fetch(`${cashfree.baseUrl}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": CASHFREE_API_VERSION,
        "x-client-id": cashfree.appId,
        "x-client-secret": cashfree.secretKey,
      },
      body: JSON.stringify({
        order_id: input.orderId,
        order_amount: amountMajor,
        order_currency: input.currency,
        customer_details: {
          customer_id: `guest_${input.orderId.slice(-12)}`,
          customer_phone: "9999999999",
        },
        order_meta: {
          return_url: `${input.returnUrl}?order_id={order_id}&provider=cashfree`,
          notify_url: input.notifyUrl,
          payment_methods: input.market === "IN" ? "upi,cc,dc,nb" : "cc,dc",
        },
        order_note: `CineStamp Premium (${input.planType})`,
      }),
    });

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok || typeof data.payment_session_id !== "string") {
      throw new Error(
        typeof data.message === "string"
          ? `Cashfree error: ${data.message}`
          : "Failed to create Cashfree order."
      );
    }

    const hostedBase =
      cashfree.environment === "production"
        ? "https://payments.cashfree.com/links"
        : "https://sandbox.cashfree.com/pg/checkout";

    return {
      providerOrderId: String(data.cf_order_id ?? input.orderId),
      status: "pending",
      paymentSessionId: data.payment_session_id,
      checkoutUrl:
        typeof data.payment_link === "string"
          ? data.payment_link
          : `${hostedBase}?payment_session_id=${encodeURIComponent(data.payment_session_id)}`,
      raw: data,
    };
  },

  async verifyPayment(
    input: VerifyProviderPaymentInput
  ): Promise<VerifyProviderPaymentResult> {
    const { cashfree } = getServerEnv();
    if (!cashfree.configured) {
      return {
        verified: false,
        status: "failed",
        failureReason: "Cashfree credentials are not configured.",
      };
    }

    const response = await fetch(
      `${cashfree.baseUrl}/orders/${encodeURIComponent(input.orderId)}`,
      {
        headers: {
          "x-api-version": CASHFREE_API_VERSION,
          "x-client-id": cashfree.appId,
          "x-client-secret": cashfree.secretKey,
        },
        cache: "no-store",
      }
    );

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok) {
      return {
        verified: false,
        status: "failed",
        failureReason: "Could not confirm order status with Cashfree.",
        raw: data,
      };
    }

    const orderStatus = String(data.order_status ?? "").toUpperCase();
    const orderCurrency = String(data.order_currency ?? "").toUpperCase();
    const orderAmountMinor = Math.round(Number(data.order_amount ?? 0) * 100);

    if (
      orderStatus === "PAID" &&
      orderCurrency === input.expectedCurrency &&
      orderAmountMinor === input.expectedAmountMinor
    ) {
      return {
        verified: true,
        status: "paid",
        providerPaymentId: String(data.cf_order_id ?? input.orderId),
        raw: data,
      };
    }

    if (orderStatus === "EXPIRED" || orderStatus === "TERMINATED") {
      return {
        verified: false,
        status: "failed",
        failureReason: `Order status: ${orderStatus}`,
        raw: data,
      };
    }

    return {
      verified: false,
      status: "pending",
      raw: data,
    };
  },
};

export function verifyCashfreeWebhookSignature(
  rawBody: string,
  timestamp: string | null,
  signature: string | null
): boolean {
  const { cashfree } = getServerEnv();
  if (!cashfree.configured || !timestamp || !signature) return false;
  const computed = hmacSha256Base64(`${timestamp}${rawBody}`, cashfree.secretKey);
  return safeEqual(computed, signature);
}
