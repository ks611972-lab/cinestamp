import { getServerEnv } from "@/config/env";
import type {
  CreateProviderOrderInput,
  CreateProviderOrderResult,
  PaymentAdapter,
  VerifyProviderPaymentInput,
  VerifyProviderPaymentResult,
} from "./types";
import type { MarketCode } from "@/types";

async function getPayPalAccessToken(): Promise<string> {
  const { paypal } = getServerEnv();
  const auth = Buffer.from(`${paypal.clientId}:${paypal.clientSecret}`).toString(
    "base64"
  );
  const res = await fetch(`${paypal.baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || "Failed to authenticate with PayPal.");
  }
  return data.access_token;
}

export const paypalAdapter: PaymentAdapter = {
  id: "paypal",

  isAvailableForMarket(market: MarketCode): boolean {
    const env = getServerEnv();
    if (!env.paymentsEnabled || !env.paypal.configured) return false;
    return market === "INTL";
  },

  async createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult> {
    const { paypal } = getServerEnv();
    if (!paypal.configured) {
      throw new Error("PayPal credentials are not configured.");
    }

    const token = await getPayPalAccessToken();
    const amountStr = (input.amountMinor / 100).toFixed(2);

    const res = await fetch(`${paypal.baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": input.orderId,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: input.orderId,
            description: `CineStamp Premium (${input.planType})`,
            amount: {
              currency_code: input.currency,
              value: amountStr,
            },
          },
        ],
        application_context: {
          brand_name: "CineStamp",
          shipping_preference: "NO_SHIPPING",
          user_action: "PAY_NOW",
          return_url: `${input.returnUrl}?order_id=${encodeURIComponent(input.orderId)}&provider=paypal`,
          cancel_url: `${input.returnUrl}?cancelled=1`,
        },
      }),
    });

    const data = (await res.json()) as {
      id?: string;
      links?: Array<{ rel: string; href: string }>;
      message?: string;
    };

    if (!res.ok || !data.id) {
      throw new Error(data.message || "Failed to create PayPal order.");
    }

    const approveLink = data.links?.find((l) => l.rel === "approve")?.href;
    return {
      providerOrderId: data.id,
      status: "pending",
      checkoutUrl: approveLink,
      raw: data as unknown as Record<string, unknown>,
    };
  },

  async verifyPayment(
    input: VerifyProviderPaymentInput
  ): Promise<VerifyProviderPaymentResult> {
    const { paypal } = getServerEnv();
    if (!paypal.configured || !input.providerOrderId) {
      return {
        verified: false,
        status: "failed",
        failureReason: "Missing PayPal configuration or order ID.",
      };
    }

    const token = await getPayPalAccessToken();
    const res = await fetch(
      `${paypal.baseUrl}/v2/checkout/orders/${encodeURIComponent(input.providerOrderId)}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = (await res.json()) as Record<string, unknown>;
    if (res.ok && String(data.status) === "COMPLETED") {
      return {
        verified: true,
        status: "paid",
        providerPaymentId: String(data.id ?? input.providerOrderId),
        raw: data,
      };
    }

    return {
      verified: false,
      status: "pending",
      failureReason:
        typeof data.message === "string"
          ? data.message
          : "PayPal capture has not completed yet.",
      raw: data,
    };
  },
};

export async function verifyPayPalWebhookSignature(
  headers: Headers,
  rawBody: string
): Promise<boolean> {
  const { paypal } = getServerEnv();
  if (!paypal.configured || !paypal.webhookId) return false;

  const transmissionId = headers.get("paypal-transmission-id");
  const transmissionTime = headers.get("paypal-transmission-time");
  const certUrl = headers.get("paypal-cert-url");
  const authAlgo = headers.get("paypal-auth-algo");
  const transmissionSig = headers.get("paypal-transmission-sig");

  if (
    !transmissionId ||
    !transmissionTime ||
    !certUrl ||
    !authAlgo ||
    !transmissionSig
  ) {
    return false;
  }

  try {
    const token = await getPayPalAccessToken();
    const res = await fetch(
      `${paypal.baseUrl}/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transmission_id: transmissionId,
          transmission_time: transmissionTime,
          cert_url: certUrl,
          auth_algo: authAlgo,
          transmission_sig: transmissionSig,
          webhook_id: paypal.webhookId,
          webhook_event: JSON.parse(rawBody),
        }),
      }
    );
    const data = (await res.json()) as { verification_status?: string };
    return data.verification_status === "SUCCESS";
  } catch {
    return false;
  }
}
