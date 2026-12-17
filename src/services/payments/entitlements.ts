import { cookies } from "next/headers";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { entitlementRedemptions, entitlements, paymentOrders } from "@/db/schema";
import { getPlanCredits } from "@/config/markets";
import {
  randomToken,
  sha256Hex,
  signEntitlementToken,
  verifyEntitlementTokenSignature,
} from "@/lib/crypto";
import type { EntitlementState, PlanType } from "@/types";

export const ENTITLEMENT_COOKIE_NAME = "cs_entitlement";
const ENTITLEMENT_TTL_DAYS = 90;

export async function issueEntitlementForOrder(orderId: string): Promise<{
  entitlementId: string;
  rawToken: string;
  alreadyIssued: boolean;
}> {
  const [order] = await db
    .select()
    .from(paymentOrders)
    .where(eq(paymentOrders.id, orderId))
    .limit(1);

  if (!order || order.status !== "paid") {
    throw new Error("Cannot issue entitlement for an unpaid order.");
  }

  const [existing] = await db
    .select()
    .from(entitlements)
    .where(eq(entitlements.orderId, orderId))
    .limit(1);

  // Rotate token cleanly only on initial issue; on idempotent re-verification
  // of a paid order by the server, re-issue a fresh signed token bound to the same record
  // if needed (since raw token isn't stored).
  if (existing) {
    const freshToken = signEntitlementToken(existing.id);
    await db
      .update(entitlements)
      .set({ tokenHash: sha256Hex(freshToken), updatedAt: new Date() })
      .where(eq(entitlements.id, existing.id));
    return {
      entitlementId: existing.id,
      rawToken: freshToken,
      alreadyIssued: true,
    };
  }

  const entitlementId = randomToken("ent", 12);
  const rawToken = signEntitlementToken(entitlementId);
  const planType: PlanType = order.planType === "pack_3" || order.planType === "standard" ? order.planType : "single";
  const credits = getPlanCredits(planType);
  const expiresAt = new Date(
    Date.now() + ENTITLEMENT_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await db.insert(entitlements).values({
    id: entitlementId,
    orderId: order.id,
    tokenHash: sha256Hex(rawToken),
    planType,
    isSandbox: order.isSandbox,
    totalCredits: credits,
    remainingCredits: credits,
    status: "active",
    expiresAt,
  });

  return { entitlementId, rawToken, alreadyIssued: false };
}

export async function getEntitlementFromCookie(): Promise<EntitlementState> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ENTITLEMENT_COOKIE_NAME)?.value;
    if (!rawToken) {
      return { active: false, totalCredits: 0, remainingCredits: 0 };
    }
    return await getEntitlementFromToken(rawToken);
  } catch {
    return { active: false, totalCredits: 0, remainingCredits: 0 };
  }
}

export async function getEntitlementFromToken(
  rawToken: string
): Promise<EntitlementState> {
  const entitlementId = verifyEntitlementTokenSignature(rawToken);
  if (!entitlementId) {
    return { active: false, totalCredits: 0, remainingCredits: 0 };
  }

  let row;
  try {
    const tokenHash = sha256Hex(rawToken);
    [row] = await db
      .select()
      .from(entitlements)
      .where(
        and(eq(entitlements.id, entitlementId), eq(entitlements.tokenHash, tokenHash))
      )
      .limit(1);
  } catch {
    return { active: false, totalCredits: 0, remainingCredits: 0 };
  }

  if (!row || row.status !== "active" || row.remainingCredits <= 0) {
    return { active: false, totalCredits: 0, remainingCredits: 0 };
  }

  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
    return { active: false, totalCredits: 0, remainingCredits: 0 };
  }

  return {
    active: true,
    id: row.id,
    planType: row.planType === "pack_3" || row.planType === "standard" ? row.planType : "single",
    isSandbox: row.isSandbox,
    totalCredits: row.totalCredits,
    remainingCredits: row.remainingCredits,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
  };
}

/**
 * Atomically decrements 1 export credit when generating a watermark-free HD export.
 */
export async function redeemEntitlementCredit(params: {
  rawToken: string;
  productCategory: string;
  style: string;
  format: string;
  collectionSlug?: string | null;
}): Promise<{ ok: boolean; remainingCredits: number; reason?: string }> {
  const entitlementId = verifyEntitlementTokenSignature(params.rawToken);
  if (!entitlementId) {
    return { ok: false, remainingCredits: 0, reason: "Invalid entitlement token." };
  }

  const tokenHash = sha256Hex(params.rawToken);

  const [updated] = await db
    .update(entitlements)
    .set({
      remainingCredits: sql`${entitlements.remainingCredits} - 1`,
      status: sql`CASE WHEN ${entitlements.remainingCredits} - 1 <= 0 THEN 'exhausted' ELSE 'active' END`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(entitlements.id, entitlementId),
        eq(entitlements.tokenHash, tokenHash),
        eq(entitlements.status, "active"),
        gt(entitlements.remainingCredits, 0)
      )
    )
    .returning();

  if (!updated) {
    return {
      ok: false,
      remainingCredits: 0,
      reason: "No remaining premium export credits.",
    };
  }

  await db.insert(entitlementRedemptions).values({
    id: randomToken("red", 10),
    entitlementId: updated.id,
    productCategory: params.productCategory,
    style: params.style,
    format: params.format,
    collectionSlug: params.collectionSlug ?? null,
  });

  return { ok: true, remainingCredits: updated.remainingCredits };
}
