"use client";

import Link from "next/link";
import { Check, Crown, Sparkles, Layers } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { MarketSelector } from "./MarketSelector";

export function PricingSection({ compact = false }: { compact?: boolean }) {
  const { market } = useApp();
  const { pricing } = market;

  return (
    <section
      id="pricing"
      className={compact ? "py-6" : "py-20 sm:py-24 border-t border-white/[0.06]"}
    >
      <div className={compact ? "" : "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"}>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0A93B]/30 bg-[#F0A93B]/10 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#F0A93B]">
              Simple &amp; Honest Pricing
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F7] sm:text-4xl">
              Free to create. Optional HD upgrade.
            </h2>
            <p className="text-sm sm:text-base text-[#9BA1AD]">
              No subscriptions, no forced login, and zero rewarded video ads.
              Download your Standard PNG free anytime — or grab crisp
              watermark-free HD artwork.
            </p>
          </div>
          <MarketSelector />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Option A — Free Standard */}
          <div className="flex flex-col rounded-3xl border border-white/10 bg-[#12141A] p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#9BA1AD]">
                Option A · Standard
              </span>
              <span className="rounded-full border border-[#64D6C2]/30 bg-[#64D6C2]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#64D6C2]">
                Always Available
              </span>
            </div>
            <h3 className="mt-3 text-xl font-bold text-[#F4F5F7]">
              Free Standard
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold text-[#F4F5F7]">
                {pricing.symbol}0
              </span>
              <span className="text-xs text-[#9BA1AD]">forever</span>
            </div>
            <p className="mt-2 text-xs text-[#9BA1AD]">
              Supported by unobtrusive display ads where enabled — never blocks
              downloads.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-[#D4D8E2]">
              {[
                "All 4 collectible categories",
                "Both Cinematic & Fun styles",
                "Standard 1080 × 1350 PNG download",
                "Local photo cropping & live preview",
                "Discreet CineStamp attribution badge",
                "No account or payment required",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#64D6C2]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/create"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-[#F4F5F7] transition hover:bg-white/10"
            >
              Create Free Collectible
            </Link>
          </div>

          {/* Option B1 — Single Premium */}
          <div className="flex flex-col rounded-3xl border border-[#F0A93B]/35 bg-[#151720] p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#F0A93B]">
                Option B · Single
              </span>
              <Sparkles className="h-4 w-4 text-[#F0A93B]" />
            </div>
            <h3 className="mt-3 text-xl font-bold text-[#F4F5F7]">
              Single Premium HD
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold text-[#F4F5F7]">
                {pricing.singleFormatted}
              </span>
              <span className="text-xs text-[#9BA1AD]">one-time · 1 export</span>
            </div>
            <p className="mt-2 text-xs text-[#9BA1AD]">
              Ideal when you want one print-ready, clean keepsake for Instagram
              Stories or framing.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-[#E2E5EC]">
              {[
                "Ultra-sharp 2160 × 2700 HD export",
                "Zero watermark — clean collector finish",
                "PNG & WebP export formats",
                "Ad-free creation & download session",
                "Preview exact artwork before paying",
                "Instant unlock after verified payment",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F0A93B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/checkout?plan=single"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-[#F0A93B]/60 bg-[#F0A93B]/15 px-5 py-3 text-sm font-bold text-[#FCD385] transition hover:bg-[#F0A93B]/25"
            >
              View Single HD ({pricing.singleFormatted})
            </Link>
          </div>

          {/* Option B2 — Collector Pack (3 Premium Designs) */}
          <div className="relative flex flex-col rounded-3xl border border-[#F0A93B] bg-gradient-to-b from-[#1E1A14] via-[#151720] to-[#12141A] p-7 shadow-[0_24px_80px_-24px_rgba(240,169,59,0.28)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#FCD385]">
                Best Value · 3 Credits
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0A93B] px-2.5 py-0.5 text-[11px] font-bold text-[#0B0C10]">
                <Crown className="h-3 w-3" />
                Collector Pack
              </span>
            </div>
            <h3 className="mt-3 text-xl font-bold text-[#F4F5F7]">
              Collector Pack (×3)
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold text-[#FCD385]">
                {pricing.packFormatted}
              </span>
              <span className="text-xs text-[#C4C9D4]">
                one-time · 3 HD exports
              </span>
            </div>
            <p className="mt-2 text-xs text-[#C4C9D4]">
              Export both Cinematic &amp; Fun editions — or make cards for your
              whole squad.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-[#F4F5F7]">
              {[
                "3 separate HD (2160 × 2700) exports",
                "Mix any categories & styles freely",
                "Zero watermark on all 3 downloads",
                "PNG & WebP formats supported",
                "Ad-free while credits remain active",
                "Server-signed pass valid for 90 days",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#F0A93B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/checkout?plan=pack_3"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-5 py-3 text-sm font-bold text-[#0B0C10] shadow-lg transition hover:brightness-110"
            >
              Get Collector Pack ({pricing.packFormatted})
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#7E8594]">
          Prices shown are proposed configurable launch prices in {pricing.currency}.{" "}
          {!market.paymentsEnabled
            ? "Note: Online payment checkout is currently paused until provider credentials are configured — Free Standard downloads are 100% active."
            : market.sandboxMode
              ? "Note: Staging sandbox test mode is enabled; no real charges are processed in sandbox orders."
              : "All paid orders are verified server-side before unlocking HD credits."}
        </p>
      </div>
    </section>
  );
}
