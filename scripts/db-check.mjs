// Read-only apart from one test row, which is rolled back. Never prints the URL.
import "dotenv/config";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL);
url.searchParams.delete("sslmode");
const client = new pg.Client({
  connectionString: url.toString(),
  ssl: /\.supabase\.(com|co)$/.test(url.hostname) ? { rejectUnauthorized: false } : undefined,
});
const tables = ["admin_sessions","analytics_events","collections","entitlement_redemptions","entitlements","payment_orders","webhook_events"];
try {
  await client.connect();
  console.log("SELECT 1:", (await client.query("select 1 as ok")).rows[0].ok === 1 ? "PASS" : "FAIL");
  const { rows } = await client.query("select table_name from information_schema.tables where table_schema='public'");
  for (const t of tables) console.log(t, rows.some((r) => r.table_name === t) ? "PASS" : "MISSING");
  await client.query("begin");
  const insert = `insert into payment_orders (id,idempotency_key,market,country_code,provider,plan_type,currency,amount_minor)
    values ($1,'db-check-key','IN','IN','cashfree','standard','INR',900) on conflict (idempotency_key) do nothing returning id`;
  console.log("insert:", (await client.query(insert, ["db-check-1"])).rowCount === 1 ? "PASS" : "FAIL");
  const got = await client.query("select amount_minor from payment_orders where idempotency_key='db-check-key'");
  console.log("retrieve:", got.rows[0]?.amount_minor === 900 ? "PASS" : "FAIL");
  console.log("idempotency:", (await client.query(insert, ["db-check-2"])).rowCount === 0 ? "PASS" : "FAIL");
  await client.query("rollback");
} catch (err) {
  console.error("FAILED:", err.code ?? "", err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
