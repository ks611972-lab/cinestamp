"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  Crown,
  Pencil,
  Maximize2,
  X,
  PlusCircle,
  Check,
  Sparkles,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PRODUCT_MAP } from "@/config/products";
import { getCollectionTheme, isDoomsdayCollection } from "@/config/collection-themes";
import { getDefaultTemplateForCategory, TEMPLATE_MAP } from "@/config/templates";
import { CollectibleCanvas } from "./CollectibleCanvas";
import { StyleSelector } from "./StyleSelector";
import { AdSlot } from "./AdSlot";
import {
  exportCollectibleImage,
  triggerBrowserDownload,
} from "@/services/rendering";
import { getAnonymousSessionId, trackEvent } from "@/services/analytics-client";
import type { ExportFormat } from "@/types";

export function PreviewClient() {
  const router = useRouter();
  const {
    category,
    style,
    setStyle,
    collectionSlug,
    collectionName,
    templateId,
    formState,
    market,
    entitlement,
    refreshEntitlement,
    setLastExport,
  } = useApp();

  const [zoomOpen, setZoomOpen] = useState(false);
  const [busyTier, setBusyTier] = useState<"free" | "premium" | null>(null);
  const [premiumFormat, setPremiumFormat] = useState<ExportFormat>("png");
  const [error, setError] = useState<string | null>(null);

  const isDoom = isDoomsdayCollection(collectionSlug);
  const theme = getCollectionTheme(collectionSlug);
  const activeTemplate =
    TEMPLATE_MAP[templateId]?.category === category
      ? TEMPLATE_MAP[templateId]
      : getDefaultTemplateForCategory(collectionSlug, category);
  const meta = PRODUCT_MAP[category];
  const data = formState[category];
  const hasPremiumCredits = entitlement.active && entitlement.remainingCredits > 0;
  const previewTier = hasPremiumCredits ? "premium" : "free";

  const handleDownloadFree = async () => {
    setError(null);
    setBusyTier("free");
    try {
      const result = await exportCollectibleImage({
        category,
        style,
        data,
        tier: "free",
        format: "png",
        collectionSlug,
        collectionName,
        templateId: activeTemplate.id,
      });
      triggerBrowserDownload(result.blob, result.filename);
      setLastExport({
        category,
        style,
        templateId: activeTemplate.id,
        collectionSlug,
        tier: "free",
        format: "png",
        filename: result.filename,
        width: result.width,
        height: result.height,
        dataUrl: result.dataUrl,
        blob: result.blob,
        createdAt: Date.now(),
      });
      trackEvent({
        eventName: "download_standard",
        productCategory: category,
        style,
        collectionSlug,
        path: "/preview",
      });
      router.push("/success?tier=free");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate PNG download."
      );
    } finally {
      setBusyTier(null);
    }
  };

  const handleDownloadPremium = async () => {
    setError(null);
    setBusyTier("premium");
    try {
      // Server-verified atomic credit redemption BEFORE generating watermark-free HD export
      const res = await fetch("/api/entitlements/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productCategory: category,
          style,
          format: premiumFormat,
          collectionSlug,
          sessionId: getAnonymousSessionId(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        remainingCredits?: number;
      };
      if (!res.ok || !json.ok) {
        await refreshEntitlement();
        setError(json.error || "Unable to verify premium credit.");
        setBusyTier(null);
        return;
      }

      const result = await exportCollectibleImage({
        category,
        style,
        data,
        tier: "premium",
        format: premiumFormat,
        collectionSlug,
        collectionName,
        templateId: activeTemplate.id,
      });
      triggerBrowserDownload(result.blob, result.filename);
      setLastExport({
        category,
        style,
        templateId: activeTemplate.id,
        collectionSlug,
        tier: "premium",
        format: premiumFormat,
        filename: result.filename,
        width: result.width,
        height: result.height,
        dataUrl: result.dataUrl,
        blob: result.blob,
        createdAt: Date.now(),
      });
      await refreshEntitlement();
      router.push("/success?tier=premium");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not export HD collectible."
      );
    } finally {
      setBusyTier(null);
    }
  };

  const goCheckout = (plan: "single" | "pack_3") => {
    trackEvent({
      eventName: "premium_selected",
      productCategory: category,
      style,
      collectionSlug,
      metadata: { plan },
    });
    router.push(`/checkout?plan=${plan}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <span
            className={`text-[11px] font-mono uppercase tracking-widest ${
              isDoom ? "text-[#A2B98A]" : "text-[#F0A93B]"
            }`}
          >
            {isDoom
              ? `${theme.displayName} · ${activeTemplate.code}`
              : "Final Artwork Preview"}
          </span>
          <h1
            className={`text-2xl font-bold text-[#F4F5F7] sm:text-3xl ${
              isDoom ? "font-tech uppercase tracking-wide" : "font-display"
            }`}
          >
            {activeTemplate.title || meta.title} — {theme.styleShortLabels[style]}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9BA1AD]">
            This is the exact artwork that will be exported — inspect before
            downloading or upgrading.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Details
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#C4C9D4] hover:bg-white/5 hover:text-white"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Create Another
          </Link>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
        {/* Artwork Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StyleSelector
              value={style}
              onChange={setStyle}
              size="sm"
              collectionSlug={collectionSlug}
              shortLabels
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-[#D4D8E2] hover:border-white/40 cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Zoom Fullscreen
            </button>
          </div>

          <div className="mx-auto max-w-[480px]">
            <CollectibleCanvas
              category={category}
              style={style}
              data={data}
              tier={previewTier}
              collectionSlug={collectionSlug}
              collectionName={collectionName}
              templateId={activeTemplate.id}
              scale={0.75}
            />
          </div>

          <p className="text-center text-[11px] font-mono text-[#7E8594]">
            {hasPremiumCredits
              ? "Previewing your watermark-free HD edition (2160 × 2700 px)"
              : "Previewing Free Standard edition (1080 × 1350 px with discreet badge)"}
          </p>
        </div>

        {/* Export Options Column */}
        <div className="lg:col-span-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
            >
              {error}
            </div>
          )}

          {/* Option A: Free Standard (Always available) */}
          <div className="rounded-3xl border border-white/12 bg-[#12141A] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center rounded-full border border-[#64D6C2]/30 bg-[#64D6C2]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#64D6C2]">
                  {activeTemplate.accessTier === "premium"
                    ? "Free Standard Preview · Watermarked"
                    : "Free · Always Available"}
                </span>
                <h2 className="mt-2 text-xl font-bold text-[#F4F5F7]">
                  {activeTemplate.accessTier === "premium"
                    ? "Download Standard Preview PNG"
                    : "Download Standard PNG"}
                </h2>
              </div>
              <span className="font-display text-2xl font-bold text-[#F4F5F7]">
                {market.pricing.symbol}0
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#B6BCC8]">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#64D6C2]" />
                1080 × 1350 px crisp PNG (ready for WhatsApp &amp; Stories)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#64D6C2]" />
                Includes discreet CineStamp attribution badge
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#64D6C2]" />
                Instant local download — no signup, no ad-watch wall
              </li>
            </ul>
            <button
              type="button"
              disabled={busyTier !== null}
              onClick={() => void handleDownloadFree()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white text-[#0B0C10] px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider transition hover:bg-[#E8EBF0] disabled:opacity-60 cursor-pointer"
            >
              {busyTier === "free" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Rendering PNG…
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download Standard (Free)
                </>
              )}
            </button>
          </div>

          {/* Option B: Premium HD (either active credit redemption or upgrade card) */}
          {hasPremiumCredits ? (
            <div className="rounded-3xl border border-[#F0A93B] bg-gradient-to-b from-[#1E1A13] to-[#12141A] p-6 space-y-4 shadow-[0_20px_60px_-20px_rgba(240,169,59,0.35)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F0A93B] px-2.5 py-0.5 text-[11px] font-bold text-[#0B0C10]">
                    <Crown className="h-3 w-3" />
                    Premium Pass Active
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#F4F5F7]">
                    Export Watermark-Free HD
                  </h2>
                </div>
                <span className="rounded-xl border border-[#F0A93B]/40 bg-[#F0A93B]/10 px-3 py-1.5 text-center font-mono">
                  <span className="block text-lg font-bold leading-none text-[#FCD385]">
                    {entitlement.remainingCredits}
                  </span>
                  <span className="text-[10px] text-[#C4C9D4]">
                    {entitlement.remainingCredits === 1 ? "credit" : "credits"}
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#9BA1AD]">Format:</span>
                {(["png", "webp"] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setPremiumFormat(fmt)}
                    className={`rounded-full px-3 py-1 font-mono uppercase font-semibold transition cursor-pointer ${
                      premiumFormat === fmt
                        ? "bg-[#F0A93B] text-[#0B0C10]"
                        : "border border-white/15 text-[#C4C9D4]"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={busyTier !== null}
                onClick={() => void handleDownloadPremium()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#0B0C10] shadow-lg transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {busyTier === "premium" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Rendering 2160×2700 HD…
                  </>
                ) : (
                  <>
                    <Crown className="h-4 w-4" />
                    Download HD (Use 1 Credit)
                  </>
                )}
              </button>
              <p className="text-[11px] text-[#9BA1AD]">
                2160 × 2700 px · Zero watermark · Ad-free session active.
                {entitlement.isSandbox && " (Sandbox test pass)"}
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-[#F0A93B]/45 bg-gradient-to-b from-[#1B1813] to-[#12141A] p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F0A93B]/40 bg-[#F0A93B]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#FCD385]">
                    <Sparkles className="h-3 w-3" />
                    Optional Upgrade
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#F4F5F7]">
                    Upgrade to Premium HD
                  </h2>
                </div>
                <span className="text-right">
                  <span className="block font-display text-2xl font-bold text-[#FCD385]">
                    {market.pricing.singleFormatted}
                  </span>
                  <span className="text-[10px] font-mono text-[#9BA1AD]">
                    or 3 for {market.pricing.packFormatted}
                  </span>
                </span>
              </div>

              <ul className="space-y-1.5 text-xs text-[#D4D8E2]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#F0A93B]" />
                  2160 × 2700 px ultra-sharp HD (4× pixel area)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#F0A93B]" />
                  Zero watermark — clean collector finish
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#F0A93B]" />
                  Both PNG &amp; WebP formats + ad-free experience
                </li>
              </ul>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => goCheckout("single")}
                  className="inline-flex items-center justify-center rounded-full border border-[#F0A93B]/60 bg-[#F0A93B]/15 px-4 py-3 text-xs font-bold text-[#FCD385] transition hover:bg-[#F0A93B]/25 cursor-pointer"
                >
                  Single HD · {market.pricing.singleFormatted}
                </button>
                <button
                  type="button"
                  onClick={() => goCheckout("pack_3")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-4 py-3 text-xs font-extrabold text-[#0B0C10] transition hover:brightness-110 cursor-pointer"
                >
                  <Crown className="h-3.5 w-3.5" />
                  3-Pack · {market.pricing.packFormatted}
                </button>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-[#8A91A0]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#64D6C2]" />
                {market.paymentsEnabled
                  ? "Server-verified checkout. One-time payment, no subscription."
                  : "Checkout is currently paused while payment credentials are configured. Free downloads remain open."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Clearly separated AdSlot below the preview fold — never touching buttons */}
      <div className="mt-12">
        <AdSlot placement="preview" />
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[560px]">
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute -top-12 right-0 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <CollectibleCanvas
              category={category}
              style={style}
              data={data}
              tier={previewTier}
              collectionSlug={collectionSlug}
              collectionName={collectionName}
              templateId={activeTemplate.id}
              scale={0.95}
            />
          </div>
        </div>
      )}
    </div>
  );
}
