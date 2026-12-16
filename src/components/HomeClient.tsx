"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Wand2,
  Download,
  Lock,
  Layers,
  ChevronDown,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import {
  createDoomsdaySampleFormState,
  PRODUCT_CATEGORIES,
} from "@/config/products";
import { getCollectionTheme } from "@/config/collection-themes";
import {
  DOOMSDAY_COLLECTION_SLUG,
  getDefaultTemplateForCategory,
} from "@/config/templates";
import { CollectibleCanvas } from "./CollectibleCanvas";
import { StyleSelector } from "./StyleSelector";
import { PricingSection } from "./PricingSection";
import { AdSlot } from "./AdSlot";
import { useApp } from "@/context/AppContext";
import { trackEvent } from "@/services/analytics-client";
import { cn } from "@/lib/utils";
import type { CollectionRecord, DesignStyle, ProductCategory } from "@/types";

const FAQS = [
  {
    q: "Do my uploaded photos get sent to a server?",
    a: "No. Cropping, framing, and rendering run entirely inside your web browser using HTML5 Canvas. We do not upload or permanently store your personal photos on our servers.",
  },
  {
    q: "Do I need to create an account to make or download a collectible?",
    a: "Never. Pick a design, enter your details, preview the exact final artwork, and download your Standard 1080 × 1350 PNG immediately — no sign-up required.",
  },
  {
    q: "What is the difference between Free Standard and Premium HD?",
    a: "Free Standard downloads are always available at 1080 × 1350 PNG with a discreet CineStamp attribution pill at the bottom. Premium HD gives you watermark-free 2160 × 2700 exports (PNG and WebP) plus an ad-free session while credits are active. The Collector Pack unlocks 3 separate HD exports across any category or style.",
  },
  {
    q: "Do I have to watch a video ad to unlock the free download?",
    a: "No. CineStamp does not use rewarded video ads or locked download gates. Standard display advertising (when enabled and approved) is kept clearly separated from buttons and never blocks your download.",
  },
  {
    q: "Can I switch between Cinematic and Fun styles without re-typing?",
    a: "Yes. Your text and cropped photo stay intact when toggling between Cinematic (dark & metallic gold) and Fun (vibrant pop/meme) inside both the editor and the preview screen.",
  },
  {
    q: "Are these official cinema tickets, IDs, or studio merchandise?",
    a: "No. Every CineStamp design is original, fictional keepsake artwork made strictly for personal memories and entertainment. They contain no scannable admission barcodes or QR codes and are not affiliated with any film studio, franchise, or cinema chain.",
  },
  {
    q: "How does automatic currency detection work?",
    a: "We read only the approximate two-letter country header provided by Cloudflare/proxy routing (never GPS and never storing full IP addresses) to display INR (₹) in India and USD ($) internationally. You can switch your preferred region manually anytime from the top bar.",
  },
];

export function HomeClient({ collections }: { collections: CollectionRecord[] }) {
  const { setCategory, setStyle, setCollection, setTemplateId } = useApp();
  const [heroStyle, setHeroStyle] = useState<DesignStyle>("cinematic");
  const [gridStyle, setGridStyle] = useState<DesignStyle>("cinematic");
  const [compareCat, setCompareCat] = useState<ProductCategory>("survivor-id");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const sampleData = useMemo(() => createDoomsdaySampleFormState(true), []);
  const activeCollection =
    collections.find((c) => c.slug === DOOMSDAY_COLLECTION_SLUG) ??
    collections.find((c) => c.status === "active") ??
    collections[0];
  const activeSlug = activeCollection?.slug || DOOMSDAY_COLLECTION_SLUG;
  const activeTheme = getCollectionTheme(activeSlug);
  const upcomingCollections = collections.filter((c) => c.status !== "active");

  const startWith = (cat: ProductCategory, st: DesignStyle) => {
    const tpl = getDefaultTemplateForCategory(activeSlug, cat);
    if (activeCollection) {
      setCollection(activeCollection.slug, activeCollection.name);
    }
    setCategory(cat);
    setTemplateId(tpl.id);
    setStyle(st);
    trackEvent({
      eventName: "category_selected",
      productCategory: cat,
      style: st,
      collectionSlug: activeSlug,
      metadata: { templateId: tpl.id },
    });
  };

  return (
    <div className="relative">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        {/* Atmospheric backdrop image */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url('/assets/doomsday/banner-doomsday.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0C10]/80 via-[#0B0C10]/78 to-[#0B0C10]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-1/4 h-[480px] w-[480px] rounded-full bg-[#F0A93B]/12 blur-[130px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F0A93B]/35 bg-[#12141A]/85 px-3.5 py-1.5 text-xs font-medium text-[#FCD385] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-[#F0A93B]" />
                <span>Now Live: {activeCollection?.name || "Premiere Night Collection"}</span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[0.04em] text-[#F4F5F7] sm:text-5xl lg:text-6xl">
                YOUR NIGHT.
                <span className="block bg-gradient-to-r from-[#FCE2A6] via-[#F0A93B] to-[#D4881F] bg-clip-text text-transparent">
                  YOUR STORY.
                </span>
              </h1>

              <p className="mx-auto max-w-xl text-base leading-relaxed text-[#C4C9D4] sm:text-lg lg:mx-0">
                {BRAND.subheadline} {BRAND.coreIdea}
              </p>

              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <Link
                  href="/create"
                  onClick={() => startWith("survivor-id", heroStyle)}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-7 py-4 text-xs sm:text-sm font-extrabold uppercase tracking-[0.1em] text-[#0B0C10] shadow-[0_12px_40px_-8px_rgba(240,169,59,0.55)] transition hover:brightness-110 whitespace-nowrap"
                >
                  <span>Create Your Collectible</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/collections"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-7 py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.1em] text-[#F4F5F7] backdrop-blur transition hover:border-[#F0A93B]/50 hover:bg-white/[0.08] whitespace-nowrap"
                >
                  <span>Explore Designs</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-[#9BA1AD] lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#64D6C2]" />
                  Free 1080×1350 PNG
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#F0A93B]" />
                  Photos stay on your device
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#F0A93B]" />
                  12 Doomsday templates · No login
                </span>
              </div>
            </div>

            {/* Right Interactive Fanned Showcase */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative mx-auto flex w-full max-w-[520px] items-center justify-center pt-4 pb-6">
                {/* Left angled card */}
                <Link
                  href={`/create?collection=${activeSlug}&category=movie-night-wrapped&template=doom-rep-analysis&style=${heroStyle}`}
                  onClick={() => startWith("movie-night-wrapped", heroStyle)}
                  aria-label="Preview Final Night Report example"
                  className="hidden sm:block absolute left-0 top-10 w-[48%] -rotate-6 transition duration-300 hover:-rotate-3 hover:z-20 hover:scale-[1.03]"
                >
                  <CollectibleCanvas
                    category="movie-night-wrapped"
                    style={heroStyle}
                    data={sampleData["movie-night-wrapped"]}
                    collectionSlug={activeSlug}
                    templateId="doom-rep-analysis"
                    tier="free"
                    scale={0.4}
                  />
                </Link>

                {/* Right angled card */}
                <Link
                  href={`/create?collection=${activeSlug}&category=last-squad-standing&template=doom-sq-poster&style=${heroStyle}`}
                  onClick={() => startWith("last-squad-standing", heroStyle)}
                  aria-label="Preview Last Squad Standing example"
                  className="hidden sm:block absolute right-0 top-10 w-[48%] rotate-6 transition duration-300 hover:rotate-3 hover:z-20 hover:scale-[1.03]"
                >
                  <CollectibleCanvas
                    category="last-squad-standing"
                    style={heroStyle}
                    data={sampleData["last-squad-standing"]}
                    collectionSlug={activeSlug}
                    templateId="doom-sq-poster"
                    tier="free"
                    scale={0.4}
                  />
                </Link>

                {/* Center featured card */}
                <Link
                  href={`/create?collection=${activeSlug}&category=survivor-id&template=doom-id-credential&style=${heroStyle}`}
                  onClick={() => startWith("survivor-id", heroStyle)}
                  aria-label="Preview Multiverse Survivor ID example"
                  className="relative z-10 w-[76%] sm:w-[58%] transition duration-300 hover:scale-[1.03]"
                >
                  <CollectibleCanvas
                    category="survivor-id"
                    style={heroStyle}
                    data={sampleData["survivor-id"]}
                    collectionSlug={activeSlug}
                    templateId="doom-id-credential"
                    tier="free"
                    scale={0.5}
                    className="shadow-[0_32px_90px_-15px_rgba(0,0,0,0.95)]"
                  />
                </Link>
              </div>

              <div className="flex flex-col items-center gap-2">
                <StyleSelector
                  value={heroStyle}
                  collectionSlug={activeSlug}
                  onChange={(st) => {
                    setHeroStyle(st);
                    trackEvent({ eventName: "style_selected", style: st, path: "/" });
                  }}
                />
                <p className="text-[11px] font-mono text-[#868D9C]">
                  Interactive example previews · Switch styles without re-typing
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ALL 4 COLLECTIBLES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-[#176B46]/40 bg-[#176B46]/12 px-3 py-1 text-[11px] font-mono uppercase tracking-widest text-[#A2B98A]">
              Featured Collection · THE DOOMSDAY ARCHIVE · 12 Templates
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F5F7] sm:text-4xl">
              Choose your keepsake format
            </h2>
            <p className="text-sm sm:text-base text-[#9BA1AD]">
              {activeTheme.tagline} Three distinct compositions per format, each
              available in Cinematic Realm and Arcane Meme styles.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StyleSelector
              value={gridStyle}
              onChange={setGridStyle}
              size="sm"
              collectionSlug={activeSlug}
              shortLabels
            />
            <Link
              href="/collections"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#F4F5F7] hover:border-[#176B46]/60 whitespace-nowrap"
            >
              View All 12
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCT_CATEGORIES.map((product) => {
            const copy = activeTheme.products[product.id];
            const tpl = getDefaultTemplateForCategory(activeSlug, product.id);
            return (
              <article
                key={product.id}
                className="group flex flex-col rounded-3xl border border-white/10 bg-[#12141A] p-4 transition duration-300 hover:border-[#176B46]/50 hover:-translate-y-1"
              >
                <Link
                  href={`/create?collection=${activeSlug}&category=${product.id}&template=${tpl.id}&style=${gridStyle}`}
                  onClick={() => startWith(product.id, gridStyle)}
                  className="block overflow-hidden rounded-xl"
                >
                  <CollectibleCanvas
                    category={product.id}
                    style={gridStyle}
                    data={sampleData[product.id]}
                    collectionSlug={activeSlug}
                    templateId={tpl.id}
                    tier="free"
                    scale={0.38}
                    lazy
                    className="transition duration-300 group-hover:scale-[1.02]"
                  />
                </Link>
                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#B59A62]">
                      {copy.badge}
                    </span>
                    <span className="text-[10px] font-mono text-[#7E8594]">
                      3 templates
                    </span>
                  </div>
                  <h3 className="mt-1 font-tech text-lg font-bold uppercase tracking-wide text-[#F4F5F7]">
                    {copy.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#9BA1AD]">
                    {copy.description}
                  </p>
                  <Link
                    href={`/create?collection=${activeSlug}&category=${product.id}&template=${tpl.id}&style=${gridStyle}`}
                    onClick={() => startWith(product.id, gridStyle)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-[#F4F5F7] transition group-hover:border-[#176B46] group-hover:bg-[#176B46] group-hover:text-white"
                  >
                    <span>Personalise</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Separated, policy-safe AdSlot — collapses completely when ADS_ENABLED=false or premium */}
        <AdSlot placement="home" />
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="border-y border-white/[0.06] bg-[#0E1016]/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-2.5">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F0A93B]">
              How It Works
            </span>
            <h2 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
              From ticket stub to keepsake in under a minute
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Layers,
                title: "Pick a format & vibe",
                desc: "Choose Survivor Identity, Movie Night Wrapped, Last Squad Standing, or Classified Incident Report — in Cinematic or Fun style.",
              },
              {
                step: "02",
                icon: Wand2,
                title: "Personalise live & privately",
                desc: "Enter your name, date, venue, squad roles, or custom stats. Optionally upload and crop a photo — processed 100% inside your browser.",
              },
              {
                step: "03",
                icon: Download,
                title: "Export & share anywhere",
                desc: "Preview the exact final card, download your Free 1080×1350 PNG right away, or upgrade to watermark-free 2160×2700 HD and share to WhatsApp or Stories.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-3xl border border-white/10 bg-[#12141A] p-7 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0A93B]/12 text-[#F0A93B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#6E7585]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#F4F5F7]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-[#9BA1AD]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DUAL PERSONALITY COMPARISON (SAMPLE EXAMPLES) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F0A93B]">
            Two Distinct Design Personalities
          </span>
          <h2 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
            Same memory. Two completely different moods.
          </h2>
          <p className="text-sm sm:text-base text-[#9BA1AD]">
            Switch effortlessly between serious emerald-and-gold gothic collector plates and
            bold regal arcane meme editions without re-entering a single field.
            Below are sample example renders.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {PRODUCT_CATEGORIES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setCompareCat(p.id)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                compareCat === p.id
                  ? "bg-[#F0A93B] text-[#0B0C10]"
                  : "border border-white/12 bg-white/[0.03] text-[#C4C9D4] hover:border-[#F0A93B]/40"
              )}
            >
              {p.shortTitle}
            </button>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-8 md:grid-cols-2 max-w-4xl mx-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#B59A62]">
                A · {activeTheme.styleLabels.cinematic}
              </span>
              <span className="text-[11px] text-[#7E8594]">Sample preview</span>
            </div>
            <CollectibleCanvas
              category={compareCat}
              style="cinematic"
              data={sampleData[compareCat]}
              collectionSlug={activeSlug}
              templateId={getDefaultTemplateForCategory(activeSlug, compareCat).id}
              tier="free"
              scale={0.45}
              lazy
            />
            <Link
              href={`/create?collection=${activeSlug}&category=${compareCat}&style=cinematic`}
              onClick={() => startWith(compareCat, "cinematic")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#176B46]/55 bg-[#176B46]/15 px-5 py-2.5 text-xs font-bold text-[#A2B98A] transition hover:bg-[#176B46]/28"
            >
              Use Cinematic Realm
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D8BE82]">
                B · {activeTheme.styleLabels.fun}
              </span>
              <span className="text-[11px] text-[#7E8594]">Sample preview</span>
            </div>
            <CollectibleCanvas
              category={compareCat}
              style="fun"
              data={sampleData[compareCat]}
              collectionSlug={activeSlug}
              templateId={getDefaultTemplateForCategory(activeSlug, compareCat).id}
              tier="free"
              scale={0.45}
              lazy
            />
            <Link
              href={`/create?collection=${activeSlug}&category=${compareCat}&style=fun`}
              onClick={() => startWith(compareCat, "fun")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FFCB45]/50 bg-[#FFCB45]/10 px-5 py-2.5 text-xs font-bold text-[#FFCB45] transition hover:bg-[#FFCB45]/20"
            >
              Use Arcane Meme
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. COLLECTIONS (BUILT FOR EVERY EVENT) */}
      <section className="border-t border-white/[0.06] bg-[#0D0F14] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#64D6C2]">
                Modular Collections Platform
              </span>
              <h2 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
                Starting with cinema. Built for every big night.
              </h2>
              <p className="text-sm text-[#9BA1AD]">
                CineStamp is never locked to one film or franchise. New themed
                and sponsored event collections drop directly into the platform.
              </p>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F0A93B] hover:text-[#FCD385] whitespace-nowrap"
            >
              Browse All Collections
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {activeCollection && (
              <div className="relative overflow-hidden rounded-3xl border border-[#F0A93B]/45 bg-[#12141A] lg:col-span-6 flex flex-col justify-end min-h-[300px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeCollection.bannerUrl}
                  alt={activeCollection.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/65 to-transparent" />
                <div className="relative p-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F0A93B] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0B0C10]">
                      Active Now
                    </span>
                    {activeCollection.isSponsored && activeCollection.sponsorName && (
                      <span className="rounded-full border border-white/20 bg-black/60 px-3 py-0.5 text-[11px] text-[#F4F5F7]">
                        Presented by {activeCollection.sponsorName}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F4F5F7]">
                    {activeCollection.name}
                  </h3>
                  <p className="text-sm text-[#C4C9D4]">
                    {activeCollection.tagline}
                  </p>
                  <Link
                    href={`/collections?collection=${activeCollection.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B0C10] px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition hover:bg-[#F0A93B]"
                  >
                    Open Collection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
              {upcomingCollections.slice(0, 3).map((col) => (
                <div
                  key={col.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#12141A]/90 p-5"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-[#9BA1AD]">
                        <Calendar className="h-3 w-3" />
                        Upcoming
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#F4F5F7] truncate">
                      {col.name}
                    </h3>
                    <p className="text-xs text-[#9BA1AD] line-clamp-2">
                      {col.tagline}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-mono text-[#6E7585]">
                    Planned
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. PRICING */}
      <PricingSection />

      {/* 7. FAQ */}
      <section
        id="faq"
        className="border-t border-white/[0.06] bg-[#0D0F14] py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F0A93B]">
              Questions &amp; Answers
            </span>
            <h2 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#12141A]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="px-6 py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-[#F4F5F7] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#F0A93B] transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-[#9BA1AD]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
