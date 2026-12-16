import { anonymizeDailyHash } from "@/lib/crypto";

interface Bucket {
  count: number;
  resetAt: number;
}

const globalForLimiter = globalThis as typeof globalThis & {
  __cinestampRateBuckets?: Map<string, Bucket>;
};

const buckets =
  globalForLimiter.__cinestampRateBuckets ?? new Map<string, Bucket>();
globalForLimiter.__cinestampRateBuckets = buckets;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Lightweight sliding-window in-memory rate limiter keyed by anonymized daily hash.
 * Never persists raw client IP addresses.
 */
export function checkRateLimit(
  request: Request,
  scope: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const forwarded = request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  const key = anonymizeDailyHash(forwarded, `rl:${scope}`);
  const now = Date.now();

  // Opportunistic pruning to prevent unbounded growth
  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
  };
}
