import type { CurrencyCode, MarketCode, PaymentProviderId, PlanType } from "@/types";

export interface CreateProviderOrderInput {
  orderId: string;
  amountMinor: number;
  currency: CurrencyCode;
  market: MarketCode;
  planType: PlanType;
  returnUrl: string;
  notifyUrl: string;
}

export interface CreateProviderOrderResult {
  providerOrderId: string;
  status: "created" | "pending";
  paymentSessionId?: string;
  checkoutUrl?: string;
  instructions?: string;
  raw?: Record<string, unknown>;
}

export interface VerifyProviderPaymentInput {
  orderId: string;
  providerOrderId?: string | null;
  providerPaymentId?: string | null;
  expectedAmountMinor: number;
  expectedCurrency: CurrencyCode;
  sandboxOutcome?: "paid" | "failed";
}

export interface VerifyProviderPaymentResult {
  verified: boolean;
  status: "paid" | "pending" | "failed";
  providerPaymentId?: string;
  failureReason?: string;
  raw?: Record<string, unknown>;
}

export interface PaymentAdapter {
  id: PaymentProviderId;
  isAvailableForMarket(market: MarketCode): boolean;
  createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult>;
  verifyPayment(input: VerifyProviderPaymentInput): Promise<VerifyProviderPaymentResult>;
}
