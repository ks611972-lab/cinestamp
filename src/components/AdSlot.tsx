"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Policy-safe standard display advertisement container.
 * - Never renders fake/placeholder ads.
 * - Collapses completely (returns null) when ADS_ENABLED=false, publisher ID is missing,
 *   user holds an active premium entitlement, or advertising consent has not been granted.
 * - Clearly labeled as "Advertisement" and generously spaced from interactive controls.
 */
export function AdSlot({
  placement,
  className,
}: {
  placement: "home" | "collections" | "preview";
  className?: string;
}) {
  const { market, entitlement, adConsent } = useApp();
  const pushedRef = useRef(false);

  const slotId = market.adsenseSlots?.[placement] || "";
  const isPremium = entitlement.active && entitlement.remainingCredits > 0;
  const shouldRender =
    market.adsEnabled &&
    Boolean(market.adsenseClientId) &&
    Boolean(slotId) &&
    !isPremium &&
    adConsent === "granted";

  useEffect(() => {
    if (!shouldRender || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or unavailable — remain completely usable
    }
  }, [shouldRender]);

  if (!shouldRender) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={cn(
        "my-10 mx-auto max-w-4xl rounded-2xl border border-white/[0.08] bg-[#101218]/70 px-4 py-3 text-center",
        className
      )}
    >
      <div className="mb-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#7E8594]">
        Advertisement · Upgrade to Premium for an ad-free experience
      </div>
      <ins
        className="adsbygoogle block min-h-[90px] w-full overflow-hidden"
        style={{ display: "block" }}
        data-ad-client={market.adsenseClientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
