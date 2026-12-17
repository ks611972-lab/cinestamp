"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Crown,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Download,
  Lock,
  Clock,
  CheckCircle2,
  XCircle,
  FlaskConical,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PRODUCT_MAP } from "@/config/products";
import { MARKET_META } from "@/config/markets";
import { CollectibleCanvas } from "./CollectibleCanvas";
import { MarketSelector } from "./MarketSelector";
import { createIdempotencyKey } from "@/lib/utils";
import { getAnonymousSessionId } from "@/services/analytics-client";
import type { PaymentProviderId, PlanType } from "@/types";

interface ActiveOrder {
  orderId: string;
  status: string;
  provider: PaymentProviderId;
  isSandbox: boolean;
  amountFormatted: string;
  currency: string;
  checkoutUrl?: string;
  instructions?: string;
}

type CashfreeFactory = (options: { mode: "sandbox" | "production" }) => {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget: "_self";
  }) => Promise<{ error?: { message?: string } }>;
};

async function openCashfreeCheckout(
  paymentSessionId: string,
  mode: "sandbox" | "production"
) {
  const w = window as Window & { Cashfree?: CashfreeFactory };
  if (!w.Cashfree) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error("Cashfree SDK failed to load."));
      };
      document.head.appendChild(script);
    });
  }
  const result = await w.Cashfree!({ mode }).checkout({
    paymentSessionId,
    redirectTarget: "_self",
  });
  if (result?.error) throw new Error(result.error.message);
}

export function CheckoutClient({
  initialPlan,
  returnOrderId,
  cancelled,
}: {
  initialPlan?: string;
  returnOrderId?: string;
  cancelled?: boolean;
}) {
  const router = useRouter();
  const {
    market,
    entitlement,
    refreshEntitlement,
    category,
    style,
    collectionSlug,
    collectionName,
    templateId,
    formState,
  } = useApp();

  const [plan, setPlan] = useState<PlanType>(
    initialPlan === "pack_3" || initialPlan === "standard" ? initialPlan : "single"
  );
  const [selectedProvider, setSelectedProvider] = useState<PaymentProviderId | "">(
    market.availableProviders[0]?.id ?? ""
  );
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(
    cancelled ? "Payment was cancelled. Your draft is safe and no pass was issued." : null
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [utrInput, setUtrInput] = useState("");

  const effectiveProvider: PaymentProviderId | "" =
    market.availableProviders.some((p) => p.id === selectedProvider)
      ? selectedProvider
      : (market.availableProviders[0]?.id ?? "");

  const verifyOrder = useCallback(
    async (orderId: string, sandboxOutcome?: "paid" | "failed") => {
      setVerifying(true);
      setError(null);
      setNotice(null);
      try {
        const res = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            sandboxOutcome,
            sessionId: getAnonymousSessionId(),
          }),
        });
        const data = (await res.json()) as {
          verified?: boolean;
          status?: string;
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Verification request failed.");
          return;
        }
        if (data.verified && data.status === "paid") {
          await refreshEntitlement();
          setNotice("Payment verified! Your watermark-free HD credits are now active.");
          setActiveOrder((prev) => (prev ? { ...prev, status: "paid" } : null));
          setTimeout(() => router.push("/preview"), 1200);
          return;
        }
        if (data.status === "failed") {
          setError(
            data.message ||
              "Payment failed or was declined. No premium credits were issued."
          );
          setActiveOrder((prev) => (prev ? { ...prev, status: "failed" } : null));
          return;
        }
        setNotice(
          data.message ||
            "Payment is still pending confirmation. Never unlocked until verified server-side."
        );
      } catch {
        setError("Network error while verifying payment.");
      } finally {
        setVerifying(false);
      }
    },
    [refreshEntitlement, router]
  );

  // Handle redirect return from Cashfree / PayPal (strictly server-verified — never trust URL!)
  useEffect(() => {
    if (!returnOrderId) return;
    const t = window.setTimeout(() => {
      void verifyOrder(returnOrderId);
    }, 0);
    return () => window.clearTimeout(t);
  }, [returnOrderId, verifyOrder]);

  const handleCreateOrder = async () => {
    if (!effectiveProvider) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planType: plan,
          provider: effectiveProvider,
          idempotencyKey,
          collectionSlug,
          productCategory: category,
          style,
          sessionId: getAnonymousSessionId(),
        }),
      });
      const data = (await res.json()) as ActiveOrder & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not create order.");
        return;
      }
      setActiveOrder(data);
      if (effectiveProvider === "cashfree") {
        const session = data as ActiveOrder & {
          paymentSessionId?: string;
          checkoutMode?: "sandbox" | "production";
        };
        if (!session.paymentSessionId) {
          setError("Cashfree did not return a payment session.");
          return;
        }
        await openCashfreeCheckout(session.paymentSessionId, session.checkoutMode ?? "sandbox");
        return;
      }
      if (data.checkoutUrl && (data.provider === "cashfree" || data.provider === "paypal")) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setError("Network error while creating payment order.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/payments/submit-ref", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeOrder.orderId,
          transactionRef: utrInput.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not submit reference.");
        return;
      }
      setNotice(
        data.message ||
          "Transaction reference recorded. Order remains pending until manually verified."
      );
      setActiveOrder((prev) => (prev ? { ...prev, status: "pending_review" } : null));
    } catch {
      setError("Network error while submitting reference.");
    } finally {
      setBusy(false);
    }
  };

  const { pricing } = market;
  const meta = PRODUCT_MAP[category];
  const providerMeta = market.availableProviders.find(
    (p) => p.id === effectiveProvider
  );
  const checkoutReady =
    market.paymentsEnabled && market.availableProviders.length > 0;
  const priceDisplay =
    plan === "pack_3" ? pricing.packFormatted : plan === "standard" ? pricing.standardFormatted : pricing.singleFormatted;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <Link
            href="/preview"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AD] hover:text-[#F4F5F7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Preview
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#F4F5F7] sm:text-3xl">
            Premium HD Checkout
          </h1>
        </div>
        <MarketSelector />
      </div>

      {entitlement.active && entitlement.remainingCredits > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F0A93B]/50 bg-[#F0A93B]/12 px-5 py-4 text-sm">
          <div className="flex items-center gap-3">
            <Crown className="h-5 w-5 text-[#F0A93B] shrink-0" />
            <span>
              You already have{" "}
              <strong className="text-[#FCD385]">
                {entitlement.remainingCredits} active HD{" "}
                {entitlement.remainingCredits === 1 ? "credit" : "credits"}
              </strong>
              !
            </span>
          </div>
          <Link
            href="/preview"
            className="rounded-full bg-[#F0A93B] px-4 py-2 text-xs font-bold text-[#0B0C10]"
          >
            Use Credit Now
          </Link>
        </div>
      )}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Plan + Payment Flow */}
        <div className="lg:col-span-7 space-y-6">
          {/* Plan Switcher */}
          <div className="rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
              1. Choose Your Pass
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  setPlan("standard");
                  setIdempotencyKey(createIdempotencyKey());
                  setActiveOrder(null);
                }}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  plan === "standard"
                    ? "border-[#F0A93B] bg-[#F0A93B]/10"
                    : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#F4F5F7]">
                    Standard
                  </span>
                  <span className="font-display text-xl font-bold text-[#FCD385]">
                    {pricing.standardFormatted}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9BA1AD]">
                  1 watermark-free 1080×1350 export (PNG/WebP).
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlan("single");
                  setIdempotencyKey(createIdempotencyKey());
                  setActiveOrder(null);
                }}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  plan === "single"
                    ? "border-[#F0A93B] bg-[#F0A93B]/10"
                    : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#F4F5F7]">
                    Single Premium HD
                  </span>
                  <span className="font-display text-xl font-bold text-[#FCD385]">
                    {pricing.singleFormatted}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9BA1AD]">
                  1 watermark-free 2160×2700 export (PNG/WebP).
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlan("pack_3");
                  setIdempotencyKey(createIdempotencyKey());
                  setActiveOrder(null);
                }}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  plan === "pack_3"
                    ? "border-[#F0A93B] bg-[#F0A93B]/12"
                    : "border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#F4F5F7]">
                    <Crown className="h-3.5 w-3.5 text-[#F0A93B]" />
                    Collector Pack (×3)
                  </span>
                  <span className="font-display text-xl font-bold text-[#FCD385]">
                    {pricing.packFormatted}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9BA1AD]">
                  3 HD exports across any format or style. Valid 90 days.
                </p>
              </button>
            </div>
          </div>

          {/* Payment Method / Disabled Notice */}
          <div className="rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
                2. Payment Method ({MARKET_META[market.market].label})
              </h2>
              {market.sandboxMode && checkoutReady && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                  <FlaskConical className="h-3 w-3" />
                  TEST MODE
                </span>
              )}
            </div>

            {verifying && (
              <div className="flex items-center gap-3 rounded-2xl border border-[#F0A93B]/35 bg-[#F0A93B]/10 p-4 text-sm text-[#FCD385]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying payment status directly with the server…
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-xs text-red-200"
              >
                <XCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-[#64D6C2]/35 bg-[#64D6C2]/10 p-4 text-xs text-[#C4F2E9]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#64D6C2] mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {!checkoutReady ? (
              <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.07] p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-[#F0A93B] mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#F4F5F7]">
                      Premium checkout is safely disabled
                    </h3>
                    <p className="text-xs leading-relaxed text-[#C4C9D4]">
                      No verified payment provider is currently active for the{" "}
                      <strong>{MARKET_META[market.market].label}</strong> region on
                      this deployment. CineStamp never fakes payments or accepts
                      unverified screenshots.
                    </p>
                    <p className="text-xs text-[#9BA1AD]">
                      Downloads will open once payments are live.</p>
                  </div>
                </div>
                <Link
                  href="/preview"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B0C10] hover:bg-[#E6E9EE]"
                >
                  <Download className="h-4 w-4" />
                  Return to Preview
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {market.availableProviders.map((prov) => (
                    <label
                      key={prov.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                        effectiveProvider === prov.id
                          ? "border-[#F0A93B] bg-[#F0A93B]/10"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment-provider"
                        value={prov.id}
                        checked={effectiveProvider === prov.id}
                        onChange={() => {
                          setSelectedProvider(prov.id);
                          setIdempotencyKey(createIdempotencyKey());
                          setActiveOrder(null);
                        }}
                        className="mt-1 accent-[#F0A93B]"
                      />
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#F4F5F7]">
                            {prov.label}
                          </span>
                          {prov.isSandbox && (
                            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-mono text-amber-300">
                              Sandbox
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#9BA1AD]">{prov.description}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {!activeOrder && (
                  <button
                    type="button"
                    disabled={busy || !effectiveProvider}
                    onClick={() => void handleCreateOrder()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-6 py-4 text-sm font-extrabold uppercase tracking-wider text-[#0B0C10] shadow-lg transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating secure order…
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        Continue to Pay {priceDisplay}
                      </>
                    )}
                  </button>
                )}

                {/* Manual Approved Merchant QR Flow */}
                {activeOrder && activeOrder.provider === "manual_qr" && providerMeta?.manualQr && (
                  <div className="rounded-2xl border border-[#F0A93B]/35 bg-[#0D0F14] p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs font-mono text-[#9BA1AD]">
                      <span>Order: {activeOrder.orderId}</span>
                      <span className="text-[#F0A93B] font-bold">
                        {activeOrder.amountFormatted}
                      </span>
                    </div>
                    <p className="text-xs text-[#C4C9D4] leading-relaxed">
                      {activeOrder.instructions}
                    </p>
                    <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-4 text-[#0B0C10]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={providerMeta.manualQr.imageUrl}
                        alt={`Approved merchant UPI QR for ${providerMeta.manualQr.merchantName}`}
                        className="h-48 w-48 object-contain"
                      />
                      <span className="text-xs font-bold">
                        {providerMeta.manualQr.merchantName}
                      </span>
                      {providerMeta.manualQr.upiId && (
                        <span className="font-mono text-[11px] text-slate-600">
                          {providerMeta.manualQr.upiId}
                        </span>
                      )}
                    </div>

                    {activeOrder.status !== "pending_review" ? (
                      <form onSubmit={(e) => void handleSubmitUtr(e)} className="space-y-3">
                        <label
                          htmlFor="utr-input"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#B6BCC8]"
                        >
                          UPI UTR / Transaction Reference
                        </label>
                        <input
                          id="utr-input"
                          type="text"
                          required
                          value={utrInput}
                          onChange={(e) => setUtrInput(e.target.value)}
                          placeholder="e.g. 412345678901"
                          className="w-full rounded-xl border border-white/15 bg-[#12141A] px-3.5 py-2.5 text-sm font-mono text-white"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F0A93B] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B0C10] cursor-pointer"
                        >
                          <Clock className="h-4 w-4" />
                          Submit Reference for Verification
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-[#C4C9D4]">
                        Keep your order ID <strong className="font-mono">{activeOrder.orderId}</strong>. Once an admin verifies your UPI transfer, click{" "}
                        <button
                          type="button"
                          onClick={() => void verifyOrder(activeOrder.orderId)}
                          className="text-[#F0A93B] underline cursor-pointer"
                        >
                          Check Status
                        </button>
                        .
                      </div>
                    )}
                  </div>
                )}

                {/* Clearly-labeled Staging Sandbox Simulation */}
                {activeOrder && activeOrder.provider === "sandbox_test" && (
                  <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-amber-200">
                        Sandbox Order: {activeOrder.orderId}
                      </span>
                      <span className="font-bold text-amber-300">
                        {activeOrder.amountFormatted} (TEST)
                      </span>
                    </div>
                    <p className="text-xs text-[#E2E5EC]">
                      {activeOrder.instructions}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={verifying}
                        onClick={() => void verifyOrder(activeOrder.orderId, "paid")}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#64D6C2] px-4 py-3 text-xs font-extrabold text-[#0B0C10] cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Simulate Verified Success
                      </button>
                      <button
                        type="button"
                        disabled={verifying}
                        onClick={() => void verifyOrder(activeOrder.orderId, "failed")}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-400/50 bg-red-500/15 px-4 py-3 text-xs font-bold text-red-200 cursor-pointer disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" />
                        Simulate Failure
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="flex items-start gap-2 pt-2 text-[11px] leading-relaxed text-[#7E8594]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#64D6C2]" />
              <span>
                All orders are priced and verified strictly on the server.
                Reaching a return URL alone never unlocks HD downloads. Manual
                region switching does not bypass gateway eligibility checks. By
                purchasing, you agree to our{" "}
                <Link href="/terms" className="text-[#F0A93B] underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/refund" className="text-[#F0A93B] underline">
                  Refund Policy
                </Link>
                .
              </span>
            </p>
          </div>
        </div>

        {/* Right: Order Summary + Live Preview of What They're Buying */}
        <aside className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-sm font-mono uppercase tracking-wider text-[#9BA1AD]">
            Order Summary
          </h2>

          <div className="mx-auto w-48">
            <CollectibleCanvas
              watermark
              category={category}
              style={style}
              data={formState[category]}
              tier="free"
              collectionSlug={collectionSlug}
              collectionName={collectionName}
              templateId={templateId}
              scale={0.38}
            />
          </div>
          <p className="text-center text-[11px] text-[#9BA1AD]">
            Watermarked preview · {meta.title} (
            {style === "cinematic" ? "Cinematic" : "Fun"})
          </p>

          <div className="space-y-2 border-y border-white/10 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#9BA1AD]">Selected plan</span>
              <span className="font-semibold text-[#F4F5F7]">
                {plan === "pack_3" ? "Collector Pack (3 exports)" : plan === "standard" ? "Standard" : "Single Premium HD"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9BA1AD]">Billing type</span>
              <span className="text-[#D4D8E2]">One-time (no subscription)</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold">
              <span className="text-[#F4F5F7]">Total ({pricing.currency})</span>
              <span className="font-display text-xl text-[#FCD385]">
                {priceDisplay}
              </span>
            </div>
          </div>

          <ul className="space-y-2 text-xs text-[#C4C9D4]">
            {[
              plan === "standard" ? "1080 × 1350 px resolution" : "2160 × 2700 px HD resolution",
              "Zero watermark",
              "PNG & WebP export formats",
              "Ad-free experience while credits remain",
              plan === "pack_3"
                ? "Use 3 credits across any category or style"
                : "1 verified export credit",
            ].map((b) => (
              <li key={b} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#F0A93B]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
