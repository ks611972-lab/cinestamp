"use client";

import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ConsentBanner() {
  const {
    market,
    entitlement,
    adConsent,
    setAdConsent,
    consentModalOpen,
    setConsentModalOpen,
  } = useApp();

  const isPremium = entitlement.active && entitlement.remainingCredits > 0;
  const autoShow = market.adsEnabled && !isPremium && adConsent === "unknown";

  if (!autoShow && !consentModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and advertising preferences"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#12151E]/98 p-5 text-[#F4F5F7] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-xl bg-[#F0A93B]/15 p-2 text-[#F0A93B]">
            <Cookie className="h-4 w-4" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold">Privacy &amp; Cookie Preferences</h2>
            <p className="text-xs leading-relaxed text-[#9BA1AD]">
              Essential cookies remember your region selection and any verified
              premium pass.{" "}
              {market.adsEnabled
                ? "Standard display ads keep CineStamp free. Choose whether to allow advertising cookies."
                : "Display advertising is currently disabled on this deployment. Your uploaded photos are always processed locally in your browser."}{" "}
              Read our{" "}
              <Link
                href="/privacy"
                className="text-[#F0A93B] underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
        {consentModalOpen && (
          <button
            type="button"
            onClick={() => setConsentModalOpen(false)}
            aria-label="Close preferences"
            className="rounded-lg p-1 text-[#9BA1AD] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setAdConsent("denied")}
          className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#D4D8E2] transition hover:bg-white/5 cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => setAdConsent("granted")}
          className="rounded-full bg-[#F0A93B] px-4 py-2 text-xs font-bold text-[#0B0C10] transition hover:brightness-110 cursor-pointer"
        >
          {market.adsEnabled ? "Accept Ads & Cookies" : "Save Preference"}
        </button>
      </div>
    </div>
  );
}
