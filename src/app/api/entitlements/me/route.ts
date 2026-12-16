import { NextResponse } from "next/server";
import { getEntitlementFromCookie } from "@/services/payments/entitlements";

export const dynamic = "force-dynamic";

export async function GET() {
  const entitlement = await getEntitlementFromCookie();
  return NextResponse.json(entitlement, {
    headers: { "Cache-Control": "no-store, private" },
  });
}
