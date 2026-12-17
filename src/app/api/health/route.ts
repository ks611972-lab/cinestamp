import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (err) {
    const e = err as { code?: string; cause?: { code?: string } };
    const reason = e.cause?.code ?? e.code ?? "unknown";
    return Response.json({ ok: false, reason }, { status: 500 });
  }
}
