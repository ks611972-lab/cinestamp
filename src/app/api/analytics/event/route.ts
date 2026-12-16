import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { resolveRequestMarket } from "@/services/geolocation";
import {
  ALLOWED_ANALYTICS_EVENTS,
  recordServerAnalyticsEvent,
} from "@/services/analytics-server";

const eventSchema = z.object({
  sessionId: z.string().min(6).max(64),
  eventName: z.string().min(2).max(40),
  collectionSlug: z.string().max(80).optional().nullable(),
  productCategory: z.string().max(40).optional().nullable(),
  style: z.string().max(20).optional().nullable(),
  path: z.string().max(120).optional().nullable(),
  metadata: z
    .record(z.string(), z.union([z.string().max(100), z.number(), z.boolean()]))
    .optional()
    .nullable(),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(request, "analytics", 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success || !ALLOWED_ANALYTICS_EVENTS.has(parsed.data.eventName)) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const geo = await resolveRequestMarket(request.headers);

  await recordServerAnalyticsEvent({
    rawSessionId: parsed.data.sessionId,
    eventName: parsed.data.eventName,
    countryCode: geo.countryCode,
    market: geo.market,
    collectionSlug: parsed.data.collectionSlug,
    productCategory: parsed.data.productCategory,
    style: parsed.data.style,
    path: parsed.data.path,
    metadata: parsed.data.metadata ?? null,
  });

  return NextResponse.json({ ok: true });
}
