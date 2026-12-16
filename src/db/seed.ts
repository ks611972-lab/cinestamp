import "dotenv/config";
import { db, pool } from "./index";
import { collections } from "./schema";
import { DEFAULT_COLLECTIONS } from "../config/collections";

async function seed() {
  console.log("Seeding CineStamp initial collections catalog (no fake metrics or orders)...");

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
      .onConflictDoUpdate({
        target: collections.id,
        set: {
          sortOrder: col.sortOrder,
          name: col.name,
          tagline: col.tagline,
          description: col.description,
          bannerUrl: col.bannerUrl,
          updatedAt: new Date(),
        },
      });
  }

  console.log(`Ensured ${DEFAULT_COLLECTIONS.length} collection definitions.`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
