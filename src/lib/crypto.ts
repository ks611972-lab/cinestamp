import crypto from "node:crypto";
import { getServerEnv } from "@/config/env";

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function randomToken(prefix: string, bytes = 24): string {
  return `${prefix}_${crypto.randomBytes(bytes).toString("base64url")}`;
}

export function hmacSha256Base64(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64");
}

export function hmacSha256Hex(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Computes a daily-salted non-reversible hash for visitor sessions or rate-limit keys.
 * Full IP addresses are never stored or returned.
 */
export function anonymizeDailyHash(rawIdentifier: string, scope: string): string {
  const { analyticsSalt } = getServerEnv();
  const day = new Date().toISOString().slice(0, 10);
  return hmacSha256Hex(`${scope}:${day}:${rawIdentifier}`, analyticsSalt).slice(0, 32);
}

/**
 * Signs an entitlement payload using HMAC-SHA256.
 */
export function signEntitlementToken(entitlementId: string): string {
  const { entitlementSecret } = getServerEnv();
  const nonce = crypto.randomBytes(12).toString("base64url");
  const payload = `${entitlementId}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", entitlementSecret)
    .update(payload)
    .digest("base64url");
  return `cse_${payload}.${sig}`;
}

export function verifyEntitlementTokenSignature(token: string): string | null {
  if (!token.startsWith("cse_")) return null;
  const body = token.slice(4);
  const parts = body.split(".");
  if (parts.length !== 3) return null;
  const [entitlementId, nonce, sig] = parts;
  if (!entitlementId || !nonce || !sig) return null;
  const { entitlementSecret } = getServerEnv();
  const expected = crypto
    .createHmac("sha256", entitlementSecret)
    .update(`${entitlementId}.${nonce}`)
    .digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  return entitlementId;
}
