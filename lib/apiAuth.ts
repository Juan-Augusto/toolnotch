/**
 * Optional API-key auth + in-memory fixed-window rate limiting for public
 * lookup endpoints (/api/cep, /api/cnpj).
 *
 * - Keys come from the API_KEYS env var (comma-separated). Never hardcoded.
 * - Valid `x-api-key` => KEYED_LIMIT_PER_DAY, otherwise ANON_LIMIT_PER_DAY.
 * - An invalid key silently falls back to anonymous treatment.
 * - State is per server instance (no DB). Best-effort on serverless.
 */
import { timingSafeEqual } from "node:crypto";

export const ANON_LIMIT_PER_DAY = 100;
export const KEYED_LIMIT_PER_DAY = 10000;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_BUCKETS = 50000;

interface Bucket {
  count: number;
  resetAt: number;
}
const buckets = new Map<string, Bucket>();

function getKeys(): string[] {
  return (process.env.API_KEYS || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function isValidApiKey(key: string | null): key is string {
  if (!key) return false;
  return getKeys().some((k) => safeEqual(k, key));
}

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (
    fwd?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export interface RateLimitResult {
  ok: boolean;
  keyed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(request: Request, now = Date.now()): RateLimitResult {
  const key = request.headers.get("x-api-key");
  const keyed = isValidApiKey(key);
  const limit = keyed ? KEYED_LIMIT_PER_DAY : ANON_LIMIT_PER_DAY;
  const id = keyed ? `key:${key}` : `ip:${clientIp(request)}`;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }

  let b = buckets.get(id);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(id, b);
  }
  b.count += 1;
  return {
    ok: b.count <= limit,
    keyed,
    limit,
    remaining: Math.max(0, limit - b.count),
    resetAt: b.resetAt,
  };
}

export function rateLimitHeaders(r: RateLimitResult): Record<string, string> {
  const h: Record<string, string> = {
    "X-RateLimit-Limit": String(r.limit),
    "X-RateLimit-Remaining": String(r.remaining),
    "X-RateLimit-Reset": String(Math.ceil(r.resetAt / 1000)),
  };
  if (!r.ok) {
    h["Retry-After"] = String(
      Math.max(1, Math.ceil((r.resetAt - Date.now()) / 1000)),
    );
  }
  return h;
}

/** Returns a 429 Response when over limit, otherwise null. */
export function enforceRateLimit(request: Request): Response | null {
  const r = checkRateLimit(request);
  if (r.ok) return null;
  return new Response(
    JSON.stringify({
      error: r.keyed
        ? "Rate limit exceeded for this API key."
        : "Anonymous rate limit exceeded (100/day). Send a valid x-api-key header for higher limits.",
    }),
    {
      status: 429,
      headers: { "Content-Type": "application/json", ...rateLimitHeaders(r) },
    },
  );
}
