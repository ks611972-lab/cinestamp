import { getServerEnv } from "@/config/env";
import type {
  CreateProviderOrderInput,
  CreateProviderOrderResult,
  PaymentAdapter,
  VerifyProviderPaymentInput,
  VerifyProviderPaymentResult,
} from "./types";
import type { MarketCode } from "@/types";

/**
 * Bank-approved merchant UPI QR adapter (India only).
 * Never auto-unlocks premium on a client screenshot or claim.
 * Orders stay `pending` until verified by an authenticated administrator.
 */
export const manualQrAdapter: PaymentAdapter = {
  id: "manual_qr",

  isAvailableForMarket(market: MarketCode): boolean {
    const env = getServerEnv();
    return market === "IN" && env.paymentsEnabled && env.manualQr.configured;
  },

  async createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult> {
    const { manualQr } = getServerEnv();
    if (!manualQr.configured) {
      throw new Error("Manual merchant QR is not configured.");
    }
    return {
      providerOrderId: `mqr_${input.orderId}`,
      status: "pending",
      instructions: `Scan the bank-approved merchant QR for ${manualQr.merchantName}, pay the exact amount, and submit your 12-digit UPI UTR / transaction reference below. Your order stays pending until manually verified.`,
    };
  },

  async verifyPayment(
    _input: VerifyProviderPaymentInput
  ): Promise<VerifyProviderPaymentResult> {
    // Self-verification is strictly forbidden for manual merchant QR.
    return {
      verified: false,
      status: "pending",
      failureReason:
        "Manual UPI payments require administrator verification before unlocking premium downloads.",
    };
  },
};
