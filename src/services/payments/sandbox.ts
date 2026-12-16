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
 * Clearly marked development/staging sandbox adapter.
 * Active ONLY when both PAYMENTS_ENABLED=true and PAYMENT_SANDBOX_MODE=true.
 * All orders created here are flagged `isSandbox: true` and separated from live revenue.
 */
export const sandboxAdapter: PaymentAdapter = {
  id: "sandbox_test",

  isAvailableForMarket(_market: MarketCode): boolean {
    const env = getServerEnv();
    return env.paymentsEnabled && env.paymentSandboxMode;
  },

  async createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult> {
    const env = getServerEnv();
    if (!env.paymentsEnabled || !env.paymentSandboxMode) {
      throw new Error("Sandbox test mode is disabled.");
    }
    return {
      providerOrderId: `sbx_${input.orderId}`,
      status: "pending",
      instructions:
        "Staging Sandbox Mode: no real money is charged. Trigger a simulated server verification below.",
    };
  },

  async verifyPayment(
    input: VerifyProviderPaymentInput
  ): Promise<VerifyProviderPaymentResult> {
    const env = getServerEnv();
    if (!env.paymentsEnabled || !env.paymentSandboxMode) {
      return {
        verified: false,
        status: "failed",
        failureReason: "Sandbox test mode is disabled.",
      };
    }
    if (input.sandboxOutcome === "failed") {
      return {
        verified: false,
        status: "failed",
        failureReason: "Simulated payment failure in sandbox mode.",
      };
    }
    return {
      verified: true,
      status: "paid",
      providerPaymentId: `sbx_pay_${Date.now()}`,
    };
  },
};
