import { NextResponse } from "next/server";
import { getAllCollections } from "@/services/collections";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await getAllCollections();
  return NextResponse.json({ collections: items });
}
