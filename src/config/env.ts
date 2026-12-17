import crypto from "node:crypto";

/**
 * Server-only runtime environment reader.
 * Never import this file from a client component.
 */

function boolEnv(name: string, fallback = false): boolean {
  const val = process.env[name];
  if (val === undefined || val === "") return fallback;
  return val.toLowerCase() === "true" || val === "1";
}

const globalForSecret = globalThis as typeof globalThis & {
  __cinestampEphemeralSecret?: string;
};

function getEphemeralSecret(): string {
  if (!globalForSecret.__cinestampEphemeralSecret) {
    globalForSecret.__cinestampEphemeralSecret = crypto
      .randomBytes(32)
      .toString("hex");
  }
  return globalForSecret.__cinestampEphemeralSecret;
}

export function getServerEnv() {
  const paymentsEnabled = boolEnv("PAYMENTS_ENABLED", false);
  const paymentSandboxMode = boolEnv("PAYMENT_SANDBOX_MODE", false);
  const adsEnabled = boolEnv("ADS_ENABLED", false);
  const adsenseClientId = (process.env.ADSENSE_CLIENT_ID || "").trim();

  const cashfreeAppId = (process.env.CASHFREE_APP_ID || "").trim();
  const cashfreeSecretKey = (process.env.CASHFREE_SECRET_KEY || "").trim();
  const cashfreeEnv =
    // Live mode is only possible on the Vercel Production deployment (or off Vercel)
    process.env.CASHFREE_ENVIRONMENT === "production" &&
    (process.env.VERCEL_ENV ?? "production") === "production"
      ? "production"
      : "sandbox";
  const cashfreeIntlEnabled = boolEnv("CASHFREE_INTL_ENABLED", false);

  const paypalClientId = (process.env.PAYPAL_CLIENT_ID || "").trim();
  const paypalClientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();
  const paypalEnv =
    process.env.PAYPAL_ENVIRONMENT === "production" ? "production" : "sandbox";
  const paypalWebhookId = (process.env.PAYPAL_WEBHOOK_ID || "").trim();

  const manualQrEnabled = boolEnv("MANUAL_QR_ENABLED", false);
  const manualQrImageUrl = (process.env.MANUAL_QR_IMAGE_URL || "").trim();
  const manualQrMerchantName = (process.env.MANUAL_QR_MERCHANT_NAME || "").trim();
  const manualQrUpiId = (process.env.MANUAL_QR_UPI_ID || "").trim();

  const adminPassword = (process.env.ADMIN_PASSWORD || "").trim();
  const entitlementSecret =
    (process.env.ENTITLEMENT_SECRET || "").trim() || getEphemeralSecret();
  const hasExplicitEntitlementSecret = Boolean(
    (process.env.ENTITLEMENT_SECRET || "").trim()
  );

  const analyticsSalt =
    (process.env.ANALYTICS_SALT || "").trim() || entitlementSecret;

  const publicSiteUrl = (
    process.env.PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    publicSiteUrl,
    paymentsEnabled,
    paymentSandboxMode,
    adsEnabled: adsEnabled && Boolean(adsenseClientId),
    adsFlagRaw: adsEnabled,
    adsenseClientId,
    adsenseSlots: {
      home: (process.env.ADSENSE_SLOT_HOME || "").trim(),
      collections: (process.env.ADSENSE_SLOT_COLLECTIONS || "").trim(),
      preview: (process.env.ADSENSE_SLOT_PREVIEW || "").trim(),
    },
    cashfree: {
      configured: Boolean(cashfreeAppId && cashfreeSecretKey),
      appId: cashfreeAppId,
      apiVersion: (process.env.CASHFREE_API_VERSION || "2023-08-01").trim(),
      secretKey: cashfreeSecretKey,
      environment: cashfreeEnv as "sandbox" | "production",
      intlEnabled: cashfreeIntlEnabled,
      baseUrl:
        cashfreeEnv === "production"
          ? "https://api.cashfree.com/pg"
          : "https://sandbox.cashfree.com/pg",
    },
    paypal: {
      configured: Boolean(paypalClientId && paypalClientSecret),
      clientId: paypalClientId,
      clientSecret: paypalClientSecret,
      environment: paypalEnv as "sandbox" | "production",
      webhookId: paypalWebhookId,
      baseUrl:
        paypalEnv === "production"
          ? "https://api-m.paypal.com"
          : "https://api-m.sandbox.paypal.com",
    },
    manualQr: {
      configured: Boolean(
        manualQrEnabled && manualQrImageUrl && manualQrMerchantName
      ),
      imageUrl: manualQrImageUrl,
      merchantName: manualQrMerchantName,
      upiId: manualQrUpiId,
    },
    adminPassword,
    adminConfigured: Boolean(adminPassword),
    entitlementSecret,
    hasExplicitEntitlementSecret,
    analyticsSalt,
  };
}
