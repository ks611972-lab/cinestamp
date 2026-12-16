import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { collections } from "@/db/schema";
import { DEFAULT_COLLECTIONS } from "@/config/collections";
import type { CollectionRecord, DesignStyle, ProductCategory } from "@/types";
import { isValidCategory, isValidStyle } from "@/config/products";

let seededPromise: Promise<void> | null = null;

/**
 * Ensures the initial collections catalog exists in PostgreSQL (idempotent).
 * Never inserts fabricated analytics events or payment orders.
 */
export async function ensureCollectionsSeeded(): Promise<void> {
  if (seededPromise) return seededPromise;
  seededPromise = (async () => {
    try {
      for (const col of DEFAULT_COLLECTIONS) {
        await db
          .insert(collections)
          .values({
            id: col.id,
            slug: col.slug,
            name: col.name,
            tagline: col.tagline,
            description: col.description,
            bannerUrl: col.bannerUrl,
            status: col.status,
            launchDate: new Date(col.launchDate),
            retirementDate: col.retirementDate ? new Date(col.retirementDate) : null,
            isSponsored: col.isSponsored,
            sponsorName: col.sponsorName,
            sponsorBadgeText: col.sponsorBadgeText,
            sponsorLogoUrl: col.sponsorLogoUrl,
            availableCategories: col.availableCategories,
            availableStyles: col.availableStyles,
            sortOrder: col.sortOrder,
          })
          .onConflictDoNothing({ target: collections.id });
      }
    } catch {
      seededPromise = null;
    }
  })();
  return seededPromise;
}

function mapRow(row: typeof collections.$inferSelect): CollectionRecord {
  const categories = (Array.isArray(row.availableCategories)
    ? row.availableCategories.filter(isValidCategory)
    : []) as ProductCategory[];
  const styles = (Array.isArray(row.availableStyles)
    ? row.availableStyles.filter(isValidStyle)
    : []) as DesignStyle[];
  const fallbackMeta = DEFAULT_COLLECTIONS.find((c) => c.slug === row.slug);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    supportingMessage: fallbackMeta?.supportingMessage,
    themeKey: fallbackMeta?.themeKey ?? (row.slug === "doomsday-archive" ? "doomsday" : "classic"),
    description: row.description,
    bannerUrl: row.bannerUrl,
    status:
      row.status === "upcoming" || row.status === "retired"
        ? row.status
        : "active",
    launchDate: row.launchDate.toISOString(),
    retirementDate: row.retirementDate ? row.retirementDate.toISOString() : null,
    isSponsored: row.isSponsored,
    sponsorName: row.sponsorName,
    sponsorBadgeText: row.sponsorBadgeText,
    sponsorLogoUrl: row.sponsorLogoUrl,
    availableCategories: categories,
    availableStyles: styles,
    sortOrder: row.sortOrder,
  };
}

export async function getAllCollections(): Promise<CollectionRecord[]> {
  try {
    await ensureCollectionsSeeded();
    const rows = await db
      .select()
      .from(collections)
      .orderBy(asc(collections.sortOrder), asc(collections.launchDate));
    if (rows.length === 0) return DEFAULT_COLLECTIONS;
    return rows.map(mapRow);
  } catch {
    return DEFAULT_COLLECTIONS;
  }
}

export async function getCollectionBySlug(
  slug: string
): Promise<CollectionRecord | null> {
  try {
    await ensureCollectionsSeeded();
    const [row] = await db
      .select()
      .from(collections)
      .where(eq(collections.slug, slug))
      .limit(1);
    return row ? mapRow(row) : null;
  } catch {
    return DEFAULT_COLLECTIONS.find((c) => c.slug === slug) ?? null;
  }
}
