import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import * as schema from "./schema";

function poolConfig(): PoolConfig {
  const raw = (process.env.DATABASE_URL || "").trim();
  let url: URL | null = null;
  try {
    url = raw ? new URL(raw) : null;
  } catch {
    // Never log the value: it contains the password
  }

  const isLocal = url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);

  if (!url || (isLocal && process.env.VERCEL)) {
    console.warn("DATABASE_URL is missing or invalid; database features are unavailable.");
    // A reserved hostname, so pg can never fall back to 127.0.0.1. The build still succeeds.
    return { host: "database-url-not-configured.invalid" };
  }

  // sslmode in the string would override the ssl option below
  url.searchParams.delete("sslmode");
  const isSupabase = /\.supabase\.(com|co)$/.test(url.hostname);
  const ca = process.env.DATABASE_CA_CERT;

  return {
    connectionString: url.toString(),
    // Encrypted always; the server certificate is verified when DATABASE_CA_CERT is set
    ssl: isSupabase ? (ca ? { ca } : { rejectUnauthorized: false }) : undefined,
    // Small pool per serverless instance; Supabase's transaction pooler does the sharing.
    // node-postgres sends unnamed statements, which transaction pooling supports.
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  };
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ?? new Pool(poolConfig());

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });
