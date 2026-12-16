import { getServerEnv } from "@/config/env";
import { cashfreeAdapter } from "./cashfree";
import { paypalAdapter } from "./paypal";
import { manualQrAdapter } from "./manual-qr";
import { sandboxAdapter } from "./sandbox";
import type { PaymentAdapter } from "./types";
import type {
  AvailablePaymentProvider,
  MarketCode,
  PaymentProviderId,
} from "@/types";

const ADAPTER_MAP: Record<PaymentProviderId, PaymentAdapter> = {
  cashfree: cashfreeAdapter,
  paypal: paypalAdapter,
  manual_qr: manualQrAdapter,
  sandbox_test: sandboxAdapter,
};

export function getPaymentAdapter(id: PaymentProviderId): PaymentAdapter {
  return ADAPTER_MAP[id];
}

export function getAvailableProvidersForMarket(
  market: MarketCode
): AvailablePaymentProvider[] {
  const env = getServerEnv();
  if (!env.paymentsEnabled) return [];

  const list: AvailablePaymentProvider[] = [];

  if (cashfreeAdapter.isAvailableForMarket(market)) {
    list.push({
      id: "cashfree",
      label:
        market === "IN"
          ? "Cashfree — UPI, Cards & NetBanking"
          : "Cashfree International — Cards",
      description:
        market === "IN"
          ? `Instant domestic verification (${env.cashfree.environment}).`
          : `International card checkout (${env.cashfree.environment}).`,
      isSandbox: env.cashfree.environment === "sandbox",
      requiresManualVerification: false,
    });
  }

  if (paypalAdapter.isAvailableForMarket(market)) {
    list.push({
      id: "paypal",
      label: "PayPal / International Card",
      description: `Verified PayPal checkout (${env.paypal.environment}).`,
      isSandbox: env.paypal.environment === "sandbox",
      requiresManualVerification: false,
    });
  }

  if (manualQrAdapter.isAvailableForMarket(market)) {
    list.push({
      id: "manual_qr",
      label: "Merchant UPI QR (Manual Verification)",
      description:
        "Pay via the bank-approved merchant QR and submit your UTR. Premium unlocks after admin verification.",
      isSandbox: false,
      requiresManualVerification: true,
      manualQr: {
        merchantName: env.manualQr.merchantName,
        upiId: env.manualQr.upiId,
        imageUrl: env.manualQr.imageUrl,
      },
    });
  }

  if (sandboxAdapter.isAvailableForMarket(market)) {
    list.push({
      id: "sandbox_test",
      label: "Test Mode (Staging Sandbox)",
      description:
        "No real charge. Simulates server-side order verification and signed entitlement issuance for QA.",
      isSandbox: true,
      requiresManualVerification: false,
    });
  }

  return list;
}
