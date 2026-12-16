import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { isAdminAuthenticated } from "@/services/admin-auth";
import { issueEntitlementForOrder } from "@/services/payments/entitlements";

const bodySchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().max(200).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const [order] = await db
    .select()
    .from(paymentOrders)
    .where(eq(paymentOrders.id, id))
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (parsed.data.action === "approve") {
    if (order.status === "paid") {
      return NextResponse.json({ ok: true, status: "paid", alreadyPaid: true });
    }
    await db
      .update(paymentOrders)
      .set({
        status: "paid",
        verifiedAt: new Date(),
        verifiedBy: "admin:manual",
        updatedAt: new Date(),
      })
      .where(eq(paymentOrders.id, order.id));

    await issueEntitlementForOrder(order.id);
    return NextResponse.json({ ok: true, status: "paid" });
  }

  await db
    .update(paymentOrders)
    .set({
      status: "failed",
      failureReason: parsed.data.note || "Rejected during manual verification.",
      verifiedBy: "admin:manual",
      updatedAt: new Date(),
    })
    .where(eq(paymentOrders.id, order.id));

  return NextResponse.json({ ok: true, status: "failed" });
}
