"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, Check, ChevronDown, RotateCcw } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { getCountryLabel, MARKET_META } from "@/config/markets";
import { cn } from "@/lib/utils";
import type { MarketCode } from "@/types";

export function MarketSelector({
  align = "right",
  compact = false,
}: {
  align?: "left" | "right";
  compact?: boolean;
}) {
  const { market, marketLoading, setMarketPreference } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const currentMeta = MARKET_META[market.market];

  const handleSelect = async (choice: MarketCode | "auto") => {
    setOpen(false);
    await setMarketPreference(choice);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={marketLoading}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Select region and currency"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] text-[#F4F5F7] transition hover:border-[#F0A93B]/50 hover:bg-white/[0.08] whitespace-nowrap cursor-pointer disabled:opacity-60",
          compact ? "px-2.5 py-1.5 text-xs" : "px-3 py-1.5 text-xs font-medium"
        )}
      >
        <Globe className="h-3.5 w-3.5 text-[#F0A93B]" />
        <span className="font-mono">{currentMeta.shortLabel}</span>
        <ChevronDown
          className={cn("h-3 w-3 text-[#9BA1AD] transition", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute z-50 mt-2 w-64 rounded-2xl border border-white/12 bg-[#141720] p-2 shadow-2xl backdrop-blur-xl",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#9BA1AD]">
            Region &amp; Currency
          </div>
          {(["IN", "INTL"] as MarketCode[]).map((code) => {
            const meta = MARKET_META[code];
            const active = market.market === code;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => void handleSelect(code)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition cursor-pointer",
                  active
                    ? "bg-[#F0A93B]/15 text-[#F4F5F7]"
                    : "text-[#C4C9D4] hover:bg-white/5"
                )}
              >
                <span>
                  <span className="block font-semibold">{meta.label}</span>
                  <span className="block text-[11px] text-[#9BA1AD]">
                    {code === "IN" ? "Single ₹19 · Pack ₹29" : "Single $0.99 · Pack $1.99"}
                  </span>
                </span>
                {active && <Check className="h-4 w-4 text-[#F0A93B]" />}
              </button>
            );
          })}

          {market.isManualOverride && (
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleSelect("auto")}
              className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-white/8 px-2.5 py-2 text-xs text-[#9BA1AD] transition hover:bg-white/5 hover:text-[#F4F5F7] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to auto-detected ({getCountryLabel(market.detectedCountry)})
            </button>
          )}

          <p className="mt-1.5 border-t border-white/8 px-2.5 pt-2 text-[10px] leading-relaxed text-[#7E8594]">
            Detected: {getCountryLabel(market.detectedCountry)}. Approximate country code only (no GPS, no full IP stored). Manual selection does not bypass payment checks.
          </p>
        </div>
      )}
    </div>
  );
}
