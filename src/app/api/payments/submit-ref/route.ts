import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";

const submitRefSchema = z.object({
  orderId: z.string().min(6).max(80),
  transactionRef: z
    .string()
    .trim()
    .min(6, "Please enter a valid UPI UTR / transaction reference.")
    .max(40)
    .regex(/^[A-Za-z0-9\-_]+$/, "Reference should contain letters and numbers only."),
});

/**
 * Records a customer's UPI UTR/reference for a bank-approved merchant QR order.
 * Strictly keeps the order in `pending` state — NEVER unlocks premium automatically.
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(request, "payment_ref", 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = submitRefSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid transaction reference." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(paymentOrders)
    .set({
      transactionRef: parsed.data.transactionRef.toUpperCase(),
      status: "pending",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(paymentOrders.id, parsed.data.orderId),
        eq(paymentOrders.provider, "manual_qr")
      )
    )
    .returning({ id: paymentOrders.id, status: paymentOrders.status });

  if (!updated) {
    return NextResponse.json(
      { error: "Manual QR order not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderId: updated.id,
    status: "pending",
    message:
      "Reference recorded. Your order remains pending until manually verified by an administrator. You can still download the Free Standard PNG immediately.",
  });
}
