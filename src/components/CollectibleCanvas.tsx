"use client";

import { useEffect, useRef, useState } from "react";
import { renderCollectibleToCanvas } from "@/services/rendering";
import { PRODUCT_MAP } from "@/config/products";
import { isDoomsdayCollection } from "@/config/collection-themes";
import { TEMPLATE_MAP } from "@/config/templates";
import { cn } from "@/lib/utils";
import type {
  CollectibleDataMap,
  DesignStyle,
  ExportTier,
  ProductCategory,
  TemplateId,
} from "@/types";

interface CollectibleCanvasProps<C extends ProductCategory = ProductCategory> {
  category: C;
  style: DesignStyle;
  data: CollectibleDataMap[C];
  tier?: ExportTier;
  watermark?: boolean;
  collectionSlug?: string;
  collectionName?: string;
  templateId?: TemplateId;
  /** Preview scale relative to 1080x1350. Default 0.6 for crisp fast rendering. */
  scale?: number;
  /** Defer rendering until close to viewport (useful in 12-card gallery). */
  lazy?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function CollectibleCanvas<C extends ProductCategory>({
  category,
  style,
  data,
  tier = "free",
  watermark = false,
  collectionSlug = "doomsday-archive",
  collectionName,
  templateId,
  scale = 0.6,
  lazy = false,
  className,
  ariaLabel,
}: CollectibleCanvasProps<C>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderSeq = useRef(0);
  const [rendered, setRendered] = useState(false);
  const [inView, setInView] = useState(!lazy);

  useEffect(() => {
    if (!lazy || inView) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: "420px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [lazy, inView]);

  const dataKey = JSON.stringify(data);
  const resolvedSlug =
    templateId && TEMPLATE_MAP[templateId]
      ? TEMPLATE_MAP[templateId].collectionSlug
      : collectionSlug;
  const isDoom = isDoomsdayCollection(resolvedSlug);

  useEffect(() => {
    if (!inView) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const seq = ++renderSeq.current;

    const timer = window.setTimeout(() => {
      if (seq !== renderSeq.current) return;
      void renderCollectibleToCanvas(canvas, {
        category,
        style,
        data,
        tier,
        watermark,
        collectionSlug: resolvedSlug,
        collectionName,
        templateId,
        scale,
      })
        .then(() => {
          if (seq === renderSeq.current) setRendered(true);
        })
        .catch(() => {
          if (seq === renderSeq.current) setRendered(true);
        });
    }, rendered ? 25 : 0);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, category, style, dataKey, tier, watermark, resolvedSlug, collectionName, templateId, scale]);

  const tpl = templateId ? TEMPLATE_MAP[templateId] : undefined;
  const meta = PRODUCT_MAP[category];
  const label =
    ariaLabel ||
    `${tpl?.title || meta.title} collectible preview in ${
      isDoom
        ? style === "cinematic"
          ? "Cinematic Realm"
          : "Arcane Meme"
        : style === "cinematic"
          ? "Cinematic"
          : "Fun"
    } style`;

  return (
    <div
      ref={containerRef}
      data-rendered={rendered ? "true" : "false"}
      data-template={templateId || category}
      className={cn(
        "relative w-full aspect-[4/5] overflow-hidden select-none",
        isDoom
          ? style === "cinematic"
            ? "rounded-xl bg-[#080B09] ring-1 ring-[#176B46]/50 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.95)]"
            : "rounded-xl bg-[#080B09] ring-1 ring-[#B59A62]/65 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]"
          : style === "cinematic"
            ? "rounded-2xl bg-[#0B0C10] ring-1 ring-[#F0A93B]/25 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]"
            : "rounded-2xl bg-[#FFFDF5] ring-2 ring-[#14141F] shadow-[0_18px_50px_-20px_rgba(0,0,0,0.65)]",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className={cn(
          "block h-full w-full object-contain transition-opacity duration-300",
          rendered ? "opacity-100" : "opacity-0"
        )}
      />
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0A100D]">
          <div
            className={cn(
              "h-7 w-7 animate-spin rounded-full border-2",
              isDoom
                ? "border-[#176B46]/35 border-t-[#B59A62]"
                : "border-[#F0A93B]/30 border-t-[#F0A93B]"
            )}
          />
        </div>
      )}
    </div>
  );
}
