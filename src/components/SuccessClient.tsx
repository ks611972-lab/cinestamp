"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Share2,
  MessageCircle,
  Copy,
  Check,
  PlusCircle,
  Home,
  Crown,
  Camera,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { BRAND } from "@/config/brand";
import { PRODUCT_MAP } from "@/config/products";
import { CollectibleCanvas } from "./CollectibleCanvas";
import {
  exportCollectibleImage,
  triggerBrowserDownload,
} from "@/services/rendering";
import { trackEvent } from "@/services/analytics-client";

export function SuccessClient({ tierParam }: { tierParam?: string }) {
  const {
    lastExport,
    category,
    style,
    collectionSlug,
    collectionName,
    templateId,
    formState,
    entitlement,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const tier =
    lastExport?.tier ?? (tierParam === "premium" ? "premium" : "free");
  const isPremium = tier !== "free";
  const activeCategory = lastExport?.category ?? category;
  const activeStyle = lastExport?.style ?? style;
  const activeTemplateId = lastExport?.templateId ?? templateId;
  const activeCollectionSlug = lastExport?.collectionSlug ?? collectionSlug;
  const meta = PRODUCT_MAP[activeCategory];

  const shareUrl =
    typeof window !== "undefined" ? window.location.origin : BRAND.domain;
  const shareText = `Just made my personalised ${meta.title} collectible on ${BRAND.name}! ${BRAND.tagline} Create yours: ${shareUrl}`;

  const handleDownloadAgain = async () => {
    setDownloading(true);
    try {
      if (lastExport?.blob) {
        triggerBrowserDownload(lastExport.blob, lastExport.filename);
        return;
      }
      if (lastExport?.dataUrl) {
        triggerBrowserDownload(lastExport.dataUrl, lastExport.filename);
        return;
      }
      // If user reloaded /success without cached artifact, re-render safely (free only so no unverified watermark-free bypass)
      const res = await exportCollectibleImage({
        category: activeCategory,
        style: activeStyle,
        data: formState[activeCategory],
        tier: "free",
        format: "png",
        collectionSlug: activeCollectionSlug,
        collectionName,
        templateId: activeTemplateId,
      });
      triggerBrowserDownload(res.blob, res.filename);
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = () => {
    trackEvent({
      eventName: "share_clicked",
      productCategory: activeCategory,
      style: activeStyle,
      collectionSlug,
      metadata: { channel: "whatsapp" },
    });
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    trackEvent({
      eventName: "share_clicked",
      productCategory: activeCategory,
      style: activeStyle,
      collectionSlug,
      metadata: { channel: "native" },
    });

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        if (lastExport?.blob && navigator.canShare) {
          const file = new File([lastExport.blob], lastExport.filename, {
            type: lastExport.format === "webp" ? "image/webp" : "image/png",
          });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `${BRAND.name} — ${meta.title}`,
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: `${BRAND.name} — ${meta.title}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User dismissed share sheet — fall through silently
        return;
      }
    }

    // Fallback copy link
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      trackEvent({
        eventName: "share_clicked",
        productCategory: activeCategory,
        style: activeStyle,
        collectionSlug,
        metadata: { channel: "copy" },
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  return (
    // Strictly ZERO ads on the download success screen
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="text-center space-y-3">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#64D6C2]/40 bg-[#64D6C2]/15 text-[#64D6C2]">
          {isPremium ? (
            <Crown className="h-7 w-7 text-[#F0A93B]" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>
        <h1 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
          Your memory is ready!
        </h1>
        <p className="mx-auto max-w-lg text-sm text-[#9BA1AD]">
          {isPremium
            ? "Your watermark-free collectible has been exported. Thank you for supporting CineStamp!"
            : "Your Standard 1080 × 1350 PNG download started automatically. Use the button below if you need to save another copy."}
        </p>
      </div>

      <div className="mt-10 grid items-center gap-8 md:grid-cols-12">
        {/* Final rendered card */}
        <div className="md:col-span-5 mx-auto w-full max-w-[320px]">
          {lastExport?.dataUrl ? (
            <div className="overflow-hidden rounded-2xl ring-1 ring-[#F0A93B]/35 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lastExport.dataUrl}
                alt={`Your exported ${meta.title} collectible`}
                className="block w-full h-auto"
              />
            </div>
          ) : (
            <CollectibleCanvas
              watermark
              category={activeCategory}
              style={activeStyle}
              data={formState[activeCategory]}
              tier="free"
              collectionSlug={activeCollectionSlug}
              collectionName={collectionName}
              templateId={activeTemplateId}
              scale={0.5}
            />
          )}
          <p className="mt-2.5 text-center font-mono text-[11px] text-[#7E8594]">
            {lastExport
              ? `${lastExport.width} × ${lastExport.height} px · ${lastExport.format.toUpperCase()}`
              : "1080 × 1350 px · PNG"}
            {isPremium ? " · Watermark-free" : " · Discreet attribution"}
          </p>
        </div>

        {/* Clean Download & Share Actions (zero ads or clutter) */}
        <div className="md:col-span-7 rounded-3xl border border-white/10 bg-[#12141A] p-6 sm:p-7 space-y-5">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadAgain()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-6 py-4 text-sm font-extrabold uppercase tracking-wider text-[#0B0C10] shadow-lg transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {downloading
              ? "Preparing file…"
              : `Download ${lastExport?.format.toUpperCase() || "PNG"}`}
          </button>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#64D6C2]/40 bg-[#64D6C2]/12 px-5 py-3 text-xs font-bold text-[#9BECE0] transition hover:bg-[#64D6C2]/22 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              Share on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => void handleNativeShare()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-bold text-[#F4F5F7] transition hover:bg-white/10 cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              Share via Device
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-xs font-medium text-[#9BA1AD] hover:bg-white/5 hover:text-[#F4F5F7] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#64D6C2]" />
                Link copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy CineStamp invite link
              </>
            )}
          </button>

          {/* Instagram Story Tip */}
          <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F5F7]">
              <Camera className="h-4 w-4 text-[#FF6D70]" />
              Instagram Story &amp; Feed Tip
            </div>
            <p className="text-xs leading-relaxed text-[#9BA1AD]">
              Your 4:5 portrait fits Instagram Feed without cropping. For Stories,
              add it from your gallery, pinch slightly, and drop your favourite
              caption — e.g. <em>“Still recovering. Made on {BRAND.name}.”</em>
            </p>
          </div>

          {!isPremium && !entitlement.active && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#F0A93B]/30 bg-[#F0A93B]/[0.06] px-4 py-3 text-xs">
              <span className="text-[#D4D8E2]">
                Want this in 2160×2700 HD without the badge?
              </span>
              <Link
                href="/checkout"
                className="shrink-0 font-bold text-[#F0A93B] hover:underline"
              >
                Upgrade →
              </Link>
            </div>
          )}

          {entitlement.active && entitlement.remainingCredits > 0 && (
            <div className="rounded-2xl border border-[#F0A93B]/30 bg-[#F0A93B]/10 px-4 py-3 text-xs text-[#FCD385]">
              You have <strong>{entitlement.remainingCredits}</strong> HD export{" "}
              {entitlement.remainingCredits === 1 ? "credit" : "credits"} remaining.
            </div>
          )}

          <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
            <Link
              href="/collections"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10"
            >
              <PlusCircle className="h-3.5 w-3.5 text-[#F0A93B]" />
              Create Another Collectible
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/10 px-4 py-3 text-xs font-semibold text-[#C4C9D4] hover:bg-white/5 hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
