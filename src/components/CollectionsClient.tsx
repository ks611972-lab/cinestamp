"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Crown,
  Shield,
  Megaphone,
  Radio,
  ShieldAlert,
  Sparkles,
  Smile,
  Layers,
} from "lucide-react";
import {
  createDoomsdaySampleFormState,
  createSampleFormState,
} from "@/config/products";
import {
  getCollectionTheme,
  isDoomsdayCollection,
} from "@/config/collection-themes";
import {
  CLASSIC_COLLECTION_SLUG,
  DOOMSDAY_COLLECTION_SLUG,
  DOOMSDAY_TEMPLATES,
  getTemplatesForCollection,
} from "@/config/templates";
import { CollectibleCanvas } from "./CollectibleCanvas";
import { StyleSelector } from "./StyleSelector";
import { AdSlot } from "./AdSlot";
import { useApp } from "@/context/AppContext";
import { trackEvent } from "@/services/analytics-client";
import { cn } from "@/lib/utils";
import type {
  CollectionRecord,
  DesignStyle,
  GalleryFilterKey,
  TemplateDefinition,
} from "@/types";

const FILTER_OPTIONS: Array<{ key: GalleryFilterKey; label: string }> = [
  { key: "all", label: "All Designs" },
  { key: "cinematic", label: "Cinematic" },
  { key: "fun", label: "Fun" },
  { key: "identity", label: "Identity" },
  { key: "reports", label: "Reports" },
  { key: "squad", label: "Squad Posters" },
];

export function CollectionsClient({
  collections,
  initialSlug,
}: {
  collections: CollectionRecord[];
  initialSlug?: string;
}) {
  const { setTemplateId, setStyle, setCollection } = useApp();

  const activeCollections = collections.filter((c) => c.status === "active");
  const defaultActive =
    activeCollections.find((c) => c.slug === initialSlug) ||
    activeCollections.find((c) => c.slug === DOOMSDAY_COLLECTION_SLUG) ||
    activeCollections[0] ||
    collections[0];

  const [selectedSlug, setSelectedSlug] = useState<string>(
    defaultActive?.slug || DOOMSDAY_COLLECTION_SLUG
  );
  const [filter, setFilter] = useState<GalleryFilterKey>("all");
  const [cardStyleOverrides, setCardStyleOverrides] = useState<
    Record<string, DesignStyle>
  >({});
  const [classicStyle, setClassicStyle] = useState<DesignStyle>("cinematic");

  const activeCollection =
    activeCollections.find((c) => c.slug === selectedSlug) || defaultActive;
  const isDoom = isDoomsdayCollection(activeCollection?.slug);
  const theme = getCollectionTheme(activeCollection?.slug);
  const upcoming = collections.filter((c) => c.status !== "active");

  const doomSample = useMemo(() => createDoomsdaySampleFormState(true), []);
  const classicSample = useMemo(() => createSampleFormState(true), []);

  // Build visible template list for Doomsday Archive
  // Note: every template supports BOTH Cinematic and Fun!
  // - `All Designs`: all 12 templates in their curated default style (mix of Cinematic & Fun).
  // - `Cinematic`: all 12 templates rendered in Cinematic Realm style.
  // - `Fun`: all 12 templates rendered in Arcane Meme style.
  // - `Identity` / `Reports` / `Squad Posters`: filtered by product group (3, 6, 3).
  const visibleDoomTemplates = useMemo(() => {
    return DOOMSDAY_TEMPLATES.filter((tpl) => {
      if (filter === "identity") return tpl.filterGroup === "identity";
      if (filter === "reports") return tpl.filterGroup === "reports";
      if (filter === "squad") return tpl.filterGroup === "squad";
      return true;
    });
  }, [filter]);

  const getDisplayStyleForCard = (tpl: TemplateDefinition): DesignStyle => {
    if (cardStyleOverrides[tpl.id]) return cardStyleOverrides[tpl.id];
    if (filter === "cinematic") return "cinematic";
    if (filter === "fun") return "fun";
    return tpl.defaultStyle;
  };

  const handleFilterChange = (next: GalleryFilterKey) => {
    setFilter(next);
    // Reset per-card overrides when user picks an explicit style filter so all cards snap cleanly
    if (next === "cinematic" || next === "fun" || next === "all") {
      setCardStyleOverrides({});
    }
  };

  const handleOpenTemplate = (tpl: TemplateDefinition, st: DesignStyle) => {
    setCollection(tpl.collectionSlug, theme.displayName);
    setTemplateId(tpl.id);
    setStyle(st);
    trackEvent({
      eventName: "category_selected",
      productCategory: tpl.category,
      style: st,
      collectionSlug: tpl.collectionSlug,
      metadata: { templateId: tpl.id },
    });
  };

  const toggleCardStyle = (tpl: TemplateDefinition) => {
    const cur = getDisplayStyleForCard(tpl);
    setCardStyleOverrides((prev) => ({
      ...prev,
      [tpl.id]: cur === "cinematic" ? "fun" : "cinematic",
    }));
  };

  const classicTemplates = useMemo(
    () => getTemplatesForCollection(CLASSIC_COLLECTION_SLUG),
    []
  );

  return (
    <div className={cn(isDoom && "bg-[#080B09]")}>
      {/* Collection Switcher Strip (proves multi-collection platform extensibility) */}
      {activeCollections.length > 1 && (
        <div className="border-b border-white/[0.08] bg-[#090E0B]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
            <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8594]">
              <Layers className="h-3.5 w-3.5 text-[#176B46]" />
              Active Collections
            </span>
            <div className="flex items-center gap-2">
              {activeCollections.map((col) => {
                const active = col.slug === activeCollection?.slug;
                const colIsDoom = isDoomsdayCollection(col.slug);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setSelectedSlug(col.slug)}
                    className={cn(
                      "rounded-full px-3.5 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer",
                      active
                        ? colIsDoom
                          ? "bg-[#176B46] text-white"
                          : "bg-[#F0A93B] text-[#0B0C10]"
                        : "border border-white/12 bg-white/[0.03] text-[#9BA1AD] hover:text-white"
                    )}
                  >
                    {col.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-12">
        {/* HERO BANNER — DOOMSDAY vs CLASSIC */}
        {activeCollection && (
          <section
            className={cn(
              "relative overflow-hidden border",
              isDoom
                ? "rounded-2xl border-[#176B46]/40 bg-[#090F0C] shadow-[0_32px_90px_-30px_rgba(23,107,70,0.35)]"
                : "rounded-3xl border-[#F0A93B]/35 bg-[#12141A]"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeCollection.bannerUrl}
              alt={activeCollection.name}
              className={cn(
                "absolute inset-0 h-full w-full object-cover",
                isDoom ? "opacity-75" : "opacity-45"
              )}
            />
            <div
              className={cn(
                "absolute inset-0",
                isDoom
                  ? "bg-gradient-to-r from-[#080B09] via-[#080B09]/82 to-[#080B09]/25"
                  : "bg-gradient-to-r from-[#0B0C10] via-[#0B0C10]/85 to-[#0B0C10]/40"
              )}
            />

            {isDoom && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#176B46] via-[#D8BE82] to-[#176B46]"
              />
            )}

            <div className="relative flex flex-col gap-6 p-7 sm:p-11 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-widest",
                      isDoom
                        ? "rounded bg-[#176B46] text-white"
                        : "rounded-full bg-[#F0A93B] text-[#0B0C10]"
                    )}
                  >
                    {isDoom && <Radio className="h-3 w-3" />}
                    {isDoom ? "CLASSIFIED ARCHIVE // ACTIVE" : "Active Collection"}
                  </span>
                  {isDoom && (
                    <span className="rounded border border-[#78965A]/45 bg-[#78965A]/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A7C986]">
                      12 Templates · 2 Styles
                    </span>
                  )}
                  {activeCollection.isSponsored && activeCollection.sponsorName && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-medium text-[#F4F5F7]">
                      <Megaphone className="h-3 w-3 text-[#F0A93B]" />
                      {activeCollection.sponsorBadgeText ||
                        `Presented by ${activeCollection.sponsorName}`}
                    </span>
                  )}
                </div>

                <h1
                  className={cn(
                    "font-bold text-[#F4F5F7]",
                    isDoom
                      ? "font-display text-3xl sm:text-5xl lg:text-6xl tracking-[0.06em] uppercase"
                      : "font-display text-3xl sm:text-4xl lg:text-5xl"
                  )}
                >
                  {theme.galleryHeadline}
                </h1>

                {isDoom ? (
                  <div className="space-y-2">
                    <p className="font-tech text-sm sm:text-base font-bold uppercase tracking-[0.12em] text-[#B59A62]">
                      “{theme.tagline}”
                    </p>
                    <p className="text-base sm:text-lg font-medium text-[#E6E9EF]">
                      {theme.gallerySubtitle}
                    </p>
                    <p className="text-sm leading-relaxed text-[#B8BDC6]">
                      {theme.supportingMessage} Every preview below is rendered
                      live by the exact export engine — pick any template and
                      switch between <strong className="text-white">Cinematic Realm</strong>{" "}
                      and <strong className="text-[#D8BE82]">Arcane Meme</strong>.
                    </p>
                  </div>
                ) : (
                  <p className="text-sm sm:text-base leading-relaxed text-[#C4C9D4]">
                    {activeCollection.description}
                  </p>
                )}
              </div>

              {!isDoom && (
                <div className="shrink-0 space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#9BA1AD]">
                    Preview Style
                  </p>
                  <StyleSelector value={classicStyle} onChange={setClassicStyle} />
                </div>
              )}

              {isDoom && (
                <div className="shrink-0 flex flex-wrap gap-2.5">
                  <Link
                    href="/create?collection=doomsday-archive&template=doom-id-credential&style=cinematic"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#176B46] to-[#123D2B] px-6 py-3.5 font-tech text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[0_12px_36px_-10px_rgba(23,107,70,0.7)] transition hover:brightness-110"
                  >
                    Enter Studio
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </section>
        )}

        {/* DOOMSDAY 12-TEMPLATE GALLERY */}
        {isDoom ? (
          <section className="space-y-6">
            {/* Filter Toolbar */}
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 md:flex-row md:items-center md:justify-between">
              <div
                role="tablist"
                aria-label="Filter Doomsday Archive templates"
                className="flex flex-wrap items-center gap-2"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = filter === opt.key;
                  const count =
                    opt.key === "identity"
                      ? 3
                      : opt.key === "reports"
                        ? 6
                        : opt.key === "squad"
                          ? 3
                          : 12;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleFilterChange(opt.key)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-tech text-xs font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap",
                        active
                          ? opt.key === "fun"
                            ? "bg-[#D8BE82] text-[#090A0E]"
                            : "bg-[#176B46] text-white shadow-[0_0_20px_rgba(23,107,70,0.35)]"
                          : "border border-white/12 bg-[#0D1511] text-[#B8BDC6] hover:border-white/35 hover:text-white"
                      )}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[10px]",
                          active ? "opacity-80" : "text-[#6E7585]"
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[11px] uppercase tracking-wider text-[#7E8594]">
                Showing {visibleDoomTemplates.length} of 12 templates ·{" "}
                {filter === "fun"
                  ? "Arcane Meme"
                  : filter === "cinematic"
                    ? "Cinematic Realm"
                    : "Tap style pill to preview alt"}
              </span>
            </div>

            {/* 12 Live-Rendered Template Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDoomTemplates.map((tpl) => {
                const displayStyle = getDisplayStyleForCard(tpl);
                const isFunCard = displayStyle === "fun";
                // Show member individual portraits on Roster so users immediately see both group & individual portrait modes
                const cardData = doomSample[tpl.category];

                return (
                  <article
                    key={tpl.id}
                    data-testid={`template-card-${tpl.id}`}
                    className={cn(
                      "group flex flex-col rounded-2xl border bg-[#0D1410] p-4 transition duration-300 hover:-translate-y-1",
                      isFunCard
                        ? "border-[#D8BE82]/25 hover:border-[#D8BE82]/65"
                        : "border-white/10 hover:border-[#176B46]/55"
                    )}
                  >
                    {/* Live Canvas Preview matching final export 1:1 */}
                    <Link
                      href={`/create?collection=${tpl.collectionSlug}&category=${tpl.category}&template=${tpl.id}&style=${displayStyle}`}
                      onClick={() => handleOpenTemplate(tpl, displayStyle)}
                      className="relative block overflow-hidden rounded-xl"
                    >
                      <CollectibleCanvas
                        category={tpl.category}
                        style={displayStyle}
                        data={cardData}
                        tier="free"
                        collectionSlug={tpl.collectionSlug}
                        collectionName={theme.displayName}
                        templateId={tpl.id}
                        scale={0.42}
                        lazy
                        className="transition duration-300 group-hover:scale-[1.015]"
                      />
                    </Link>

                    {/* Metadata */}
                    <div className="mt-4 flex flex-1 flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B59A62]">
                          {tpl.code} · {tpl.badge}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                            tpl.accessTier === "premium"
                              ? "border border-[#B59A62]/45 bg-[#B59A62]/15 text-[#D8BE82]"
                              : "border border-[#78965A]/45 bg-[#78965A]/15 text-[#A7C986]"
                          )}
                        >
                          {tpl.accessTier === "premium" && (
                            <Crown className="h-2.5 w-2.5" />
                          )}
                          {tpl.accessTier === "premium" ? "Premium" : "Free"}
                        </span>
                      </div>

                      <h2 className="mt-1.5 font-display text-base sm:text-lg font-bold tracking-[0.03em] text-[#ECECE4]">
                        {tpl.title}
                      </h2>
                      <p className="mt-1 flex-1 text-xs leading-relaxed text-[#9BA1AD]">
                        {tpl.description}
                      </p>

                      {/* Style Pill + Create Button */}
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCardStyle(tpl)}
                          title="Toggle between Cinematic Realm and Arcane Meme preview"
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 font-mono text-[10px] font-bold uppercase transition cursor-pointer whitespace-nowrap",
                            isFunCard
                              ? "border-[#D8BE82]/55 bg-[#D8BE82]/12 text-[#D8BE82] hover:bg-[#D8BE82]/22"
                              : "border-[#176B46]/45 bg-[#176B46]/12 text-[#A2B98A] hover:bg-[#176B46]/22"
                          )}
                        >
                          {isFunCard ? (
                            <>
                              <Crown className="h-3 w-3" />
                              Fun
                            </>
                          ) : (
                            <>
                              <Shield className="h-3 w-3" />
                              Cinematic
                            </>
                          )}
                        </button>

                        <Link
                          href={`/create?collection=${tpl.collectionSlug}&category=${tpl.category}&template=${tpl.id}&style=${displayStyle}`}
                          onClick={() => handleOpenTemplate(tpl, displayStyle)}
                          className={cn(
                            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 font-tech text-xs font-bold uppercase tracking-wider transition",
                            isFunCard
                              ? "bg-[#D8BE82] text-[#090A0E] hover:brightness-105"
                              : "bg-gradient-to-r from-[#176B46] to-[#123D2B] text-white hover:brightness-110"
                          )}
                        >
                          <span>Create</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Unofficial Non-Affiliation Disclaimer */}
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0E1016] p-4 text-xs leading-relaxed text-[#8E95A3]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B59A62]" />
              <p>
                {theme.disclaimer} All preview artwork uses sample data clearly
                rendered live by our template engine.
              </p>
            </div>
          </section>
        ) : (
          /* CLASSIC PREMIERE NIGHT 4-TEMPLATE GRID (preserved intact!) */
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4F5F7] sm:text-3xl">
                  Select a collectible to customise
                </h2>
                <p className="mt-1 text-sm text-[#9BA1AD]">
                  Classic obsidian-gold and bright pop editions for any movie night.
                </p>
              </div>
              <span className="text-xs font-mono text-[#7E8594]">
                4 categories · 2 styles
              </span>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {classicTemplates.map((tpl) => (
                <article
                  key={tpl.id}
                  className="grid gap-6 rounded-3xl border border-white/10 bg-[#12141A] p-5 sm:grid-cols-12 sm:p-6 transition hover:border-[#F0A93B]/40"
                >
                  <div className="sm:col-span-5">
                    <Link
                      href={`/create?collection=${tpl.collectionSlug}&category=${tpl.category}&template=${tpl.id}&style=${classicStyle}`}
                      onClick={() => handleOpenTemplate(tpl, classicStyle)}
                    >
                      <CollectibleCanvas
                        category={tpl.category}
                        style={classicStyle}
                        data={classicSample[tpl.category]}
                        tier="free"
                        collectionSlug={tpl.collectionSlug}
                        collectionName={theme.displayName}
                        templateId={tpl.id}
                        scale={0.38}
                      />
                    </Link>
                  </div>
                  <div className="flex flex-col sm:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#F0A93B]">
                        {tpl.badge}
                      </span>
                      <span className="rounded-full border border-[#64D6C2]/30 bg-[#64D6C2]/10 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#64D6C2]">
                        Free
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#F4F5F7]">
                      {tpl.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9BA1AD]">
                      {tpl.description}
                    </p>
                    <div className="mt-auto pt-5 flex flex-wrap gap-2.5">
                      <Link
                        href={`/create?collection=${tpl.collectionSlug}&category=${tpl.category}&template=${tpl.id}&style=cinematic`}
                        onClick={() => handleOpenTemplate(tpl, "cinematic")}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-4 py-2.5 text-xs font-bold text-[#0B0C10] transition hover:brightness-110 whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Create Cinematic
                      </Link>
                      <Link
                        href={`/create?collection=${tpl.collectionSlug}&category=${tpl.category}&template=${tpl.id}&style=fun`}
                        onClick={() => handleOpenTemplate(tpl, "fun")}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#FFCB45]/55 bg-[#FFCB45]/12 px-4 py-2.5 text-xs font-bold text-[#FFCB45] transition hover:bg-[#FFCB45]/25 whitespace-nowrap"
                      >
                        <Smile className="h-3.5 w-3.5" />
                        Create Fun
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <AdSlot placement="collections" />

        {/* Upcoming & Future Sponsored Collections */}
        <section className="border-t border-white/[0.08] pt-12 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#F4F5F7]">
              Upcoming collections
            </h2>
            <p className="text-sm text-[#9BA1AD]">
              CineStamp supports new themed drops, cultural moments, and clearly
              labelled brand-sponsored collections without rebuilding the core
              platform.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {upcoming.map((col) => (
              <div
                key={col.id}
                className="flex flex-col rounded-2xl border border-white/10 bg-[#12141A]/80 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#9BA1AD]">
                    <Calendar className="h-3 w-3" />
                    Upcoming
                  </span>
                  <span className="text-[11px] font-mono text-[#6E7585]">
                    {col.availableCategories.length} formats
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#F4F5F7]">{col.name}</h3>
                <p className="text-xs leading-relaxed text-[#9BA1AD] flex-1">
                  {col.description}
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px] text-[#7E8594]">
                  <span>Sponsor-ready slot</span>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-[#F0A93B] hover:underline"
                  >
                    Partner inquiry <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
