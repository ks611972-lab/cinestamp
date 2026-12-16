import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { collections } from "@/db/schema";
import { isAdminAuthenticated } from "@/services/admin-auth";

const patchSchema = z.object({
  status: z.enum(["active", "upcoming", "retired"]).optional(),
  isSponsored: z.boolean().optional(),
  sponsorName: z.string().max(100).nullable().optional(),
  sponsorBadgeText: z.string().max(100).nullable().optional(),
});

export async function PATCH(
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

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update fields." }, { status: 400 });
  }

  const [updated] = await db
    .update(collections)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(collections.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, collection: updated });
}
