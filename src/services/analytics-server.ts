import { db } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { anonymizeDailyHash } from "@/lib/crypto";
import type { MarketCode } from "@/types";

export const ALLOWED_ANALYTICS_EVENTS = new Set([
  "page_view",
  "category_selected",
  "style_selected",
  "editor_started",
  "creation_completed",
  "download_standard",
  "download_premium",
  "premium_selected",
  "checkout_started",
  "payment_succeeded",
  "payment_failed",
  "share_clicked",
]);

export async function recordServerAnalyticsEvent(params: {
  rawSessionId: string;
  eventName: string;
  countryCode: string;
  market: MarketCode;
  collectionSlug?: string | null;
  productCategory?: string | null;
  style?: string | null;
  path?: string | null;
  metadata?: Record<string, unknown> | null;
}): Promise<void> {
  if (!ALLOWED_ANALYTICS_EVENTS.has(params.eventName)) return;
  try {
    const sessionHash = anonymizeDailyHash(params.rawSessionId, "analytics");
    await db.insert(analyticsEvents).values({
      sessionHash,
      eventName: params.eventName,
      countryCode: (params.countryCode || "XX").slice(0, 2).toUpperCase(),
      market: params.market,
      collectionSlug: params.collectionSlug?.slice(0, 80) ?? null,
      productCategory: params.productCategory?.slice(0, 40) ?? null,
      style: params.style?.slice(0, 20) ?? null,
      path: params.path?.slice(0, 120) ?? null,
      metadata: params.metadata ?? null,
    });
  } catch {
    // Never interrupt core customer journeys if analytics write fails
  }
}
