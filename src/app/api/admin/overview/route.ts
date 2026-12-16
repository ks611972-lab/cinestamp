import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsEvents, collections, paymentOrders } from "@/db/schema";
import { isAdminAuthenticated } from "@/services/admin-auth";
import { getServerEnv } from "@/config/env";
import { getCountryLabel } from "@/config/markets";
import { ensureCollectionsSeeded } from "@/services/collections";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureCollectionsSeeded();
  const env = getServerEnv();

  // 1. Unique visitor sessions (actual recorded events only)
  const [visitorRow] = await db
    .select({
      uniqueVisitors: sql<number>`count(distinct ${analyticsEvents.sessionHash})::int`,
      indiaVisitors: sql<number>`count(distinct case when ${analyticsEvents.countryCode} = 'IN' then ${analyticsEvents.sessionHash} end)::int`,
      intlVisitors: sql<number>`count(distinct case when ${analyticsEvents.countryCode} <> 'IN' then ${analyticsEvents.sessionHash} end)::int`,
    })
    .from(analyticsEvents);

  // 2. Event counts
  const eventCountRows = await db
    .select({
      eventName: analyticsEvents.eventName,
      count: sql<number>`count(*)::int`,
    })
    .from(analyticsEvents)
    .groupBy(analyticsEvents.eventName);

  const eventCounts: Record<string, number> = {};
  for (const r of eventCountRows) {
    eventCounts[r.eventName] = r.count;
  }

  // 3. Category & style counts
  const categoryRows = await db
    .select({
      category: analyticsEvents.productCategory,
      count: sql<number>`count(*)::int`,
    })
    .from(analyticsEvents)
    .where(sql`${analyticsEvents.productCategory} is not null`)
    .groupBy(analyticsEvents.productCategory);

  const styleRows = await db
    .select({
      style: analyticsEvents.style,
      count: sql<number>`count(*)::int`,
    })
    .from(analyticsEvents)
    .where(sql`${analyticsEvents.style} is not null`)
    .groupBy(analyticsEvents.style);

  // 4. Country analytics (events)
  const countryEventRows = await db
    .select({
      countryCode: analyticsEvents.countryCode,
      visitors: sql<number>`count(distinct ${analyticsEvents.sessionHash})::int`,
      creations: sql<number>`count(*) filter (where ${analyticsEvents.eventName} = 'creation_completed')::int`,
      freeDownloads: sql<number>`count(*) filter (where ${analyticsEvents.eventName} = 'download_standard')::int`,
    })
    .from(analyticsEvents)
    .groupBy(analyticsEvents.countryCode);

  // 5. Orders aggregation (strictly separating live vs sandbox)
  const orderSummaryRows = await db
    .select({
      countryCode: paymentOrders.countryCode,
      currency: paymentOrders.currency,
      status: paymentOrders.status,
      isSandbox: paymentOrders.isSandbox,
      count: sql<number>`count(*)::int`,
      totalMinor: sql<number>`coalesce(sum(${paymentOrders.amountMinor}), 0)::int`,
    })
    .from(paymentOrders)
    .groupBy(
      paymentOrders.countryCode,
      paymentOrders.currency,
      paymentOrders.status,
      paymentOrders.isSandbox
    );

  let livePaidCount = 0;
  let sandboxPaidCount = 0;
  let failedCount = 0;
  let pendingCount = 0;
  const liveRevenueMinor: Record<string, number> = { INR: 0, USD: 0 };
  const sandboxRevenueMinor: Record<string, number> = { INR: 0, USD: 0 };

  const countryMap = new Map<
    string,
    {
      countryCode: string;
      countryName: string;
      visitors: number;
      creations: number;
      freeDownloads: number;
      premiumPurchases: number;
      revenueInrMinor: number;
      revenueUsdMinor: number;
    }
  >();

  const ensureCountry = (code: string) => {
    const upper = (code || "XX").toUpperCase();
    let entry = countryMap.get(upper);
    if (!entry) {
      entry = {
        countryCode: upper,
        countryName: getCountryLabel(upper),
        visitors: 0,
        creations: 0,
        freeDownloads: 0,
        premiumPurchases: 0,
        revenueInrMinor: 0,
        revenueUsdMinor: 0,
      };
      countryMap.set(upper, entry);
    }
    return entry;
  };

  for (const r of countryEventRows) {
    const c = ensureCountry(r.countryCode);
    c.visitors = r.visitors;
    c.creations = r.creations;
    c.freeDownloads = r.freeDownloads;
  }

  for (const r of orderSummaryRows) {
    if (r.status === "paid") {
      if (r.isSandbox) {
        sandboxPaidCount += r.count;
        sandboxRevenueMinor[r.currency] =
          (sandboxRevenueMinor[r.currency] || 0) + r.totalMinor;
      } else {
        livePaidCount += r.count;
        liveRevenueMinor[r.currency] =
          (liveRevenueMinor[r.currency] || 0) + r.totalMinor;
        const c = ensureCountry(r.countryCode);
        c.premiumPurchases += r.count;
        if (r.currency === "INR") c.revenueInrMinor += r.totalMinor;
        if (r.currency === "USD") c.revenueUsdMinor += r.totalMinor;
      }
    } else if (r.status === "failed") {
      failedCount += r.count;
    } else if (r.status === "pending" || r.status === "created") {
      pendingCount += r.count;
    }
  }

  // 6. Recent orders (no unnecessary customer PII)
  const recentOrders = await db
    .select({
      id: paymentOrders.id,
      market: paymentOrders.market,
      countryCode: paymentOrders.countryCode,
      provider: paymentOrders.provider,
      isSandbox: paymentOrders.isSandbox,
      planType: paymentOrders.planType,
      currency: paymentOrders.currency,
      amountMinor: paymentOrders.amountMinor,
      status: paymentOrders.status,
      transactionRef: paymentOrders.transactionRef,
      productCategory: paymentOrders.productCategory,
      style: paymentOrders.style,
      verifiedAt: paymentOrders.verifiedAt,
      verifiedBy: paymentOrders.verifiedBy,
      createdAt: paymentOrders.createdAt,
    })
    .from(paymentOrders)
    .orderBy(desc(paymentOrders.createdAt))
    .limit(50);

  // 7. Collections
  const collectionRows = await db
    .select({
      id: collections.id,
      slug: collections.slug,
      name: collections.name,
      status: collections.status,
      isSponsored: collections.isSponsored,
      sponsorName: collections.sponsorName,
      launchDate: collections.launchDate,
    })
    .from(collections)
    .orderBy(collections.sortOrder);

  const uniqueVisitors = visitorRow?.uniqueVisitors ?? 0;
  const conversionRate =
    uniqueVisitors > 0 ? Number(((livePaidCount / uniqueVisitors) * 100).toFixed(2)) : 0;

  return NextResponse.json({
    metrics: {
      uniqueVisitors,
      indiaVisitors: visitorRow?.indiaVisitors ?? 0,
      intlVisitors: visitorRow?.intlVisitors ?? 0,
      pageViews: eventCounts.page_view ?? 0,
      editorStarts: eventCounts.editor_started ?? 0,
      creationsCompleted: eventCounts.creation_completed ?? 0,
      standardDownloads: eventCounts.download_standard ?? 0,
      premiumDownloads: eventCounts.download_premium ?? 0,
      premiumSelections: eventCounts.premium_selected ?? 0,
      checkoutStarts: eventCounts.checkout_started ?? 0,
      shareClicks: eventCounts.share_clicked ?? 0,
      livePaidCount,
      sandboxPaidCount,
      pendingCount,
      failedCount,
      liveRevenueMinor,
      sandboxRevenueMinor,
      conversionRate,
      adImpressions: null, // Not reported unless an approved ad provider API is connected
    },
    categories: categoryRows.map((r) => ({
      category: r.category || "unknown",
      count: r.count,
    })),
    styles: styleRows.map((r) => ({
      style: r.style || "unknown",
      count: r.count,
    })),
    countries: Array.from(countryMap.values()).sort((a, b) => b.visitors - a.visitors),
    recentOrders,
    collections: collectionRows,
    integrations: {
      paymentsEnabled: env.paymentsEnabled,
      paymentSandboxMode: env.paymentSandboxMode,
      cashfreeConfigured: env.cashfree.configured,
      cashfreeEnvironment: env.cashfree.environment,
      paypalConfigured: env.paypal.configured,
      paypalEnvironment: env.paypal.environment,
      manualQrConfigured: env.manualQr.configured,
      adsEnabled: env.adsEnabled,
      adsFlagRaw: env.adsFlagRaw,
      adsenseConfigured: Boolean(env.adsenseClientId),
      hasExplicitEntitlementSecret: env.hasExplicitEntitlementSecret,
    },
  });
}
