import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // For migrations, Supabase's session pooler (port 5432) is preferred
  dbCredentials: { url: (process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL)! },
});
