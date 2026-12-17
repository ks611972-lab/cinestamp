"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  RotateCcw,
  Maximize2,
  X,
  Eye,
  SlidersHorizontal,
  ArrowLeft,
  Crown,
  AlertTriangle,
  Radio,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  createBlankFormState,
  createDoomsdaySampleFormState,
  isValidCategory,
  isValidStyle,
  PRODUCT_CATEGORIES,
} from "@/config/products";
import {
  getCollectionTheme,
  isDoomsdayCollection,
} from "@/config/collection-themes";
import {
  CLASSIC_COLLECTION_SLUG,
  DOOMSDAY_COLLECTION_SLUG,
  getDefaultTemplateForCategory,
  getTemplatesForCategory,
  isValidTemplateId,
  TEMPLATE_MAP,
} from "@/config/templates";
import { CollectibleCanvas } from "./CollectibleCanvas";
import { StyleSelector } from "./StyleSelector";
import {
  ClassifiedReportForm,
  LastSquadStandingForm,
  MovieNightWrappedForm,
  SurvivorIdForm,
} from "./EditorForms";
import { trackEvent } from "@/services/analytics-client";
import { cn } from "@/lib/utils";
import type { DesignStyle, ProductCategory, TemplateId } from "@/types";

export function EditorClient({
  initialCategory,
  initialStyle,
  initialCollectionSlug,
  initialTemplateId,
}: {
  initialCategory?: string;
  initialStyle?: string;
  initialCollectionSlug?: string;
  initialTemplateId?: string;
}) {
  const router = useRouter();
  const {
    category,
    setCategory,
    style,
    setStyle,
    collectionSlug,
    collectionName,
    setCollection,
    templateId,
    setTemplateId,
    formState,
    updateCategoryData,
    entitlement,
  } = useApp();

  const [zoomOpen, setZoomOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const startedTracked = useRef(false);

  // Sync URL query params once on initial mount
  useEffect(() => {
    if (isValidTemplateId(initialTemplateId)) {
      setTemplateId(initialTemplateId);
      const def = TEMPLATE_MAP[initialTemplateId];
      if (isValidStyle(initialStyle)) {
        setStyle(initialStyle);
      } else {
        setStyle(def.defaultStyle);
      }
      return;
    }

    const resolvedCol =
      initialCollectionSlug === CLASSIC_COLLECTION_SLUG
        ? CLASSIC_COLLECTION_SLUG
        : initialCollectionSlug === DOOMSDAY_COLLECTION_SLUG
          ? DOOMSDAY_COLLECTION_SLUG
          : undefined;

    if (resolvedCol) {
      setCollection(
        resolvedCol,
        resolvedCol === DOOMSDAY_COLLECTION_SLUG
          ? "THE DOOMSDAY ARCHIVE"
          : "Premiere Night Collection"
      );
    }
    if (isValidCategory(initialCategory)) {
      const targetCol = resolvedCol || collectionSlug;
      const def = getDefaultTemplateForCategory(targetCol, initialCategory);
      setTemplateId(def.id);
    }
    if (isValidStyle(initialStyle)) {
      setStyle(initialStyle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (startedTracked.current) return;
    startedTracked.current = true;
    trackEvent({
      eventName: "editor_started",
      productCategory: category,
      style,
      collectionSlug,
      path: "/create",
      metadata: { templateId },
    });
  }, [category, style, collectionSlug, templateId]);

  const isDoom = isDoomsdayCollection(collectionSlug);
  const theme = getCollectionTheme(collectionSlug);
  const categoryCopy = theme.products[category];
  const currentData = formState[category];
  const availableTemplates = getTemplatesForCategory(collectionSlug, category);
  const activeTemplate =
    TEMPLATE_MAP[templateId]?.category === category &&
    TEMPLATE_MAP[templateId]?.collectionSlug === collectionSlug
      ? TEMPLATE_MAP[templateId]
      : availableTemplates[0];
  const resolvedTemplateId: TemplateId = activeTemplate.id;

  const isPremiumActive = entitlement.active && entitlement.remainingCredits > 0;
  const previewTier = "free" as const;

  const handleCategorySwitch = (cat: ProductCategory) => {
    setCategory(cat);
    const nextTpl = getDefaultTemplateForCategory(collectionSlug, cat);
    setTemplateId(nextTpl.id);
    trackEvent({
      eventName: "category_selected",
      productCategory: cat,
      style,
      collectionSlug,
      metadata: { templateId: nextTpl.id },
    });
  };

  const handleTemplateSwitch = (id: TemplateId) => {
    setTemplateId(id);
    trackEvent({
      eventName: "category_selected",
      productCategory: category,
      style,
      collectionSlug,
      metadata: { templateId: id },
    });
  };

  const handleStyleSwitch = (st: DesignStyle) => {
    setStyle(st);
    trackEvent({
      eventName: "style_selected",
      productCategory: category,
      style: st,
      collectionSlug,
    });
  };

  const handleClear = () => {
    const blank = createBlankFormState();
    updateCategoryData(category, blank[category]);
  };

  const handleLoadSample = () => {
    if (!isDoom) return;
    const sample = createDoomsdaySampleFormState(true);
    updateCategoryData(category, sample[category]);
  };

  const handleProceedToPreview = () => {
    trackEvent({
      eventName: "creation_completed",
      productCategory: category,
      style,
      collectionSlug,
      metadata: { templateId: resolvedTemplateId },
    });
    router.push("/preview");
  };

  return (
    <div
      className={cn(
        "relative min-h-[calc(100vh-4rem)]",
        isDoom && "bg-[#080B09]"
      )}
    >
      {/* Subtle Doomsday tactical backdrop & top emerald & gold accent strip */}
      {isDoom && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 20% 0%, rgba(23,107,70,0.55), transparent 60%), radial-gradient(ellipse at 85% 10%, rgba(181,154,98,0.35), transparent 55%)",
            }}
          />
          <div className="border-b border-[#176B46]/30 bg-[#0B1711]/90 px-4 py-1.5 text-center">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A2B98A]">
              <Radio className="h-3 w-3 text-[#176B46]" />
              {theme.classificationLabel}
              <span className="hidden sm:inline text-[#78965A]">
                · LOCAL BROWSER RENDER · ACTIVE
              </span>
            </p>
          </div>
        </>
      )}

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8 pb-24 lg:pb-14">
        {/* Top Toolbar */}
        <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <Link
              href={`/collections?collection=${collectionSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AD] hover:text-[#F4F5F7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {collectionName}
            </Link>
            <h1
              className={cn(
                "text-2xl font-bold text-[#F4F5F7] sm:text-3xl",
                isDoom
                  ? "font-display uppercase tracking-[0.06em]"
                  : "font-display"
              )}
            >
              {theme.studioHeading}
            </h1>
          </div>

          {/* Category Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Collectible category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {PRODUCT_CATEGORIES.map((p) => {
              const active = p.id === category;
              const label = theme.products[p.id].shortTitle;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategorySwitch(p.id)}
                  className={cn(
                    "px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer",
                    isDoom ? "rounded-lg font-tech uppercase tracking-wider" : "rounded-full",
                    active
                      ? isDoom
                        ? "bg-[#176B46] text-[#F4F5F7] shadow-[0_0_20px_rgba(23,107,70,0.4)]"
                        : "bg-[#F0A93B] text-[#0B0C10]"
                      : "border border-white/12 bg-white/[0.03] text-[#C4C9D4] hover:border-white/35 hover:text-white"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Edit / Preview Switcher */}
        <div className="mt-4 flex rounded-xl border border-white/12 bg-[#12141A] p-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer",
              mobileTab === "edit"
                ? "bg-white/12 text-[#F4F5F7]"
                : "text-[#9BA1AD]"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Edit Details
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer",
              mobileTab === "preview"
                ? isDoom
                  ? "bg-[#176B46] text-white"
                  : "bg-[#F0A93B] text-[#0B0C10]"
                : "text-[#9BA1AD]"
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            Live Preview
          </button>
        </div>

        {/* Main Split Studio */}
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
          {/* Live Preview Pane */}
          <div
            className={cn(
              "lg:col-span-5 lg:sticky lg:top-20 space-y-4",
              mobileTab === "edit" ? "hidden lg:block" : "block"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StyleSelector
                value={style}
                onChange={handleStyleSwitch}
                size="sm"
                collectionSlug={collectionSlug}
                shortLabels
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom preview"
                className={cn(
                  "inline-flex items-center gap-1.5 border border-white/14 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#C4C9D4] hover:border-white/40 hover:text-white cursor-pointer",
                  isDoom ? "rounded-lg font-mono" : "rounded-full"
                )}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Zoom
              </button>
            </div>

            <div className="mx-auto max-w-[440px]">
              <CollectibleCanvas
                watermark
                category={category}
                style={style}
                data={currentData}
                tier={previewTier}
                collectionSlug={collectionSlug}
                collectionName={collectionName}
                templateId={resolvedTemplateId}
                scale={0.62}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A91A0] px-1">
              <span className="truncate">
                <span className="font-mono text-[#6E7585]">
                  {activeTemplate.code}
                </span>{" "}
                · <strong className="text-[#D4D8E2]">{activeTemplate.title}</strong>
              </span>
              {isPremiumActive ? (
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#FCD385]">
                  <Crown className="h-3 w-3" /> HD Ready
                </span>
              ) : activeTemplate.accessTier === "premium" ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#B59A62]/45 bg-[#B59A62]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#D8BE82]">
                  <Crown className="h-2.5 w-2.5" /> PREMIUM TEMPLATE
                </span>
              ) : (
                <span className="shrink-0">Watermarked preview · pay to download</span>
              )}
            </div>
          </div>

          {/* Form Controls Pane */}
          <div
            className={cn(
              "lg:col-span-7 border p-5 sm:p-7 space-y-6",
              isDoom
                ? "rounded-2xl border-[#176B46]/28 bg-[#0D1511]/95 shadow-[0_24px_80px_-30px_rgba(23,107,70,0.25)]"
                : "rounded-3xl border-white/10 bg-[#12141A]"
            )}
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider",
                    isDoom ? "text-[#176B46]" : "text-[#F0A93B]"
                  )}
                >
                  {isDoom && <AlertTriangle className="h-3 w-3" />}
                  {categoryCopy.badge}
                </span>
                <h2
                  className={cn(
                    "text-xl font-bold text-[#F4F5F7]",
                    isDoom && "font-tech uppercase tracking-wide"
                  )}
                >
                  {categoryCopy.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#9BA1AD]">
                  {theme.studioSubheading}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isDoom && (
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#C4C9D4] hover:border-[#B59A62]/50 hover:text-white cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-[#B59A62]" />
                    Sample
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClear}
                  className={cn(
                    "inline-flex items-center gap-1 border border-white/12 px-3 py-1.5 text-xs font-medium text-[#9BA1AD] hover:bg-white/5 hover:text-white cursor-pointer",
                    isDoom ? "rounded-lg" : "rounded-full"
                  )}
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              </div>
            </div>

            {/* Template Variation Selector (3 distinct compositions when on Doomsday) */}
            {availableTemplates.length > 1 && (
              <div className="space-y-2.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B8BDC6]">
                    Template Composition ({availableTemplates.length} Designs)
                  </span>
                  <div className="lg:hidden">
                    <StyleSelector
                      value={style}
                      onChange={handleStyleSwitch}
                      size="sm"
                      collectionSlug={collectionSlug}
                      shortLabels
                    />
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {availableTemplates.map((tpl) => {
                    const selected = tpl.id === resolvedTemplateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleTemplateSwitch(tpl.id)}
                        className={cn(
                          "group flex flex-col items-start rounded-xl border p-3 text-left transition cursor-pointer",
                          selected
                            ? "border-[#176B46] bg-[#176B46]/12 shadow-[inset_0_0_0_1px_rgba(23,107,70,0.4)]"
                            : "border-white/10 bg-[#09100C] hover:border-white/30"
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span className="font-mono text-[10px] text-[#8E95A3]">
                            {tpl.code}
                          </span>
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase",
                              tpl.accessTier === "premium"
                                ? "bg-[#B59A62]/20 text-[#D8BE82]"
                                : "bg-[#78965A]/20 text-[#A7C986]"
                            )}
                          >
                            {tpl.accessTier === "premium" ? "Premium" : "Free"}
                          </span>
                        </div>
                  <span className="mt-1.5 font-display text-xs font-bold tracking-wide text-[#ECECE4]">
                    {tpl.shortTitle}
                  </span>
                        <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#8E95A3]">
                          {tpl.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mobile Style Selector when only 1 template */}
            {availableTemplates.length === 1 && (
              <div className="lg:hidden">
                <StyleSelector
                  value={style}
                  onChange={handleStyleSwitch}
                  size="sm"
                  collectionSlug={collectionSlug}
                />
              </div>
            )}

            {/* Category Form */}
            {category === "survivor-id" && (
              <SurvivorIdForm
                data={formState["survivor-id"]}
                onChange={(patch) => updateCategoryData("survivor-id", patch)}
                isDoom={isDoom}
                style={style}
              />
            )}
            {category === "movie-night-wrapped" && (
              <MovieNightWrappedForm
                data={formState["movie-night-wrapped"]}
                onChange={(patch) =>
                  updateCategoryData("movie-night-wrapped", patch)
                }
                isDoom={isDoom}
              />
            )}
            {category === "last-squad-standing" && (
              <LastSquadStandingForm
                data={formState["last-squad-standing"]}
                onChange={(patch) =>
                  updateCategoryData("last-squad-standing", patch)
                }
                isDoom={isDoom}
                style={style}
              />
            )}
            {category === "classified-report" && (
              <ClassifiedReportForm
                data={formState["classified-report"]}
                onChange={(patch) => updateCategoryData("classified-report", patch)}
                isDoom={isDoom}
              />
            )}

            {/* Desktop Action Row */}
            <div className="hidden lg:flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
              <p className="text-xs text-[#8A91A0]">
                Draft stays in this browser tab only. No account needed.
              </p>
              <button
                type="button"
                onClick={handleProceedToPreview}
                className={cn(
                  "inline-flex items-center gap-2 px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider transition hover:brightness-110 cursor-pointer",
                  isDoom
                    ? "rounded-xl bg-gradient-to-r from-[#176B46] to-[#123D2B] text-white font-tech shadow-[0_10px_30px_-8px_rgba(23,107,70,0.65)]"
                    : "rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] text-[#0B0C10] shadow-[0_10px_30px_-8px_rgba(240,169,59,0.5)]"
                )}
              >
                <span>{isDoom ? "Verify & Export" : "Preview & Export"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#080B09]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileTab(mobileTab === "edit" ? "preview" : "edit")}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-[#F4F5F7] cursor-pointer"
          >
            <Eye
              className={`h-4 w-4 ${isDoom ? "text-[#176B46]" : "text-[#F0A93B]"}`}
            />
            {mobileTab === "edit" ? "Preview" : "Edit"}
          </button>
          <button
            type="button"
            onClick={handleProceedToPreview}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 text-xs font-extrabold uppercase tracking-wider cursor-pointer",
              isDoom
                ? "rounded-lg bg-gradient-to-r from-[#176B46] to-[#123D2B] text-white font-tech"
                : "rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] text-[#0B0C10]"
            )}
          >
            <span>Continue to Export</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed collectible preview"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[540px]"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute -top-12 right-0 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
              Close
            </button>
            <CollectibleCanvas
              watermark
              category={category}
              style={style}
              data={currentData}
              tier={previewTier}
              collectionSlug={collectionSlug}
              collectionName={collectionName}
              templateId={resolvedTemplateId}
              scale={0.85}
            />
          </div>
        </div>
      )}
    </div>
  );
}
