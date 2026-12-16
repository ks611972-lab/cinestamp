import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions } from "@/db/schema";
import { getServerEnv } from "@/config/env";
import { randomToken, safeEqual, sha256Hex } from "@/lib/crypto";

export const ADMIN_COOKIE_NAME = "cs_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export function verifyAdminPassword(candidate: string): boolean {
  const { adminPassword, adminConfigured } = getServerEnv();
  if (!adminConfigured || !candidate) return false;
  return safeEqual(sha256Hex(candidate), sha256Hex(adminPassword));
}

export async function createAdminSession(): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const id = randomToken("adm", 12);
  const rawToken = randomToken("csa", 32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(adminSessions).values({
    id,
    tokenHash,
    expiresAt,
  });

  return { rawToken, expiresAt };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) return false;

  const tokenHash = sha256Hex(rawToken);
  const [session] = await db
    .select({ id: adminSessions.id })
    .from(adminSessions)
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, new Date())
      )
    )
    .limit(1);

  return Boolean(session);
}

export async function revokeCurrentAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!rawToken) return;
  await db
    .delete(adminSessions)
    .where(eq(adminSessions.tokenHash, sha256Hex(rawToken)));
}
