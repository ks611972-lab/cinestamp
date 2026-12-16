"use client";

import { Sparkles, Smile, Shield, Crown } from "lucide-react";
import { getCollectionTheme, isDoomsdayCollection } from "@/config/collection-themes";
import { cn } from "@/lib/utils";
import type { DesignStyle } from "@/types";

export function StyleSelector({
  value,
  onChange,
  size = "md",
  collectionSlug,
  shortLabels = false,
  className,
}: {
  value: DesignStyle;
  onChange: (style: DesignStyle) => void;
  size?: "sm" | "md";
  collectionSlug?: string;
  shortLabels?: boolean;
  className?: string;
}) {
  const isDoom = isDoomsdayCollection(collectionSlug);
  const theme = getCollectionTheme(collectionSlug);
  const labels = shortLabels ? theme.styleShortLabels : theme.styleLabels;
  const pad = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs sm:text-sm";

  return (
    <div
      role="radiogroup"
      aria-label="Design personality"
      className={cn(
        "inline-flex items-center p-1 backdrop-blur",
        isDoom
          ? "rounded-lg border border-[#B59A62]/30 bg-[#0A110D]/95"
          : "rounded-full border border-white/10 bg-[#12141A]/95",
        className
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={value === "cinematic"}
        onClick={() => onChange("cinematic")}
        className={cn(
          "inline-flex items-center gap-1.5 font-semibold transition-all whitespace-nowrap cursor-pointer",
          isDoom ? "rounded-md font-display uppercase tracking-[0.08em]" : "rounded-full",
          pad,
          value === "cinematic"
            ? isDoom
              ? "bg-gradient-to-r from-[#176B46] to-[#123D2B] text-[#ECECE4] ring-1 ring-[#B59A62]/50 shadow-[0_0_20px_rgba(23,107,70,0.45)]"
              : "bg-gradient-to-r from-[#F0A93B] to-[#D4881F] text-[#0B0C10] shadow-[0_0_20px_rgba(240,169,59,0.35)]"
            : "text-[#9BA1AD] hover:text-[#F4F5F7]"
        )}
      >
        {isDoom ? <Shield className="h-3.5 w-3.5 text-[#D8BE82]" /> : <Sparkles className="h-3.5 w-3.5" />}
        <span>{labels.cinematic}</span>
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === "fun"}
        onClick={() => onChange("fun")}
        className={cn(
          "inline-flex items-center gap-1.5 font-semibold transition-all whitespace-nowrap cursor-pointer",
          isDoom ? "rounded-md font-display uppercase tracking-[0.08em]" : "rounded-full",
          pad,
          value === "fun"
            ? isDoom
              ? "bg-gradient-to-r from-[#D8BE82] to-[#B59A62] text-[#080B09] font-bold shadow-[0_0_18px_rgba(181,154,98,0.4)]"
              : "bg-[#FFCB45] text-[#14141F] shadow-[0_0_20px_rgba(255,203,69,0.3)]"
            : "text-[#9BA1AD] hover:text-[#F4F5F7]"
        )}
      >
        {isDoom ? <Crown className="h-3.5 w-3.5" /> : <Smile className="h-3.5 w-3.5" />}
        <span>{labels.fun}</span>
      </button>
    </div>
  );
}
