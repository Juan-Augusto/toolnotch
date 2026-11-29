import { NextResponse } from "next/server";
import { isBlockedBot } from "@/lib/blockedBots";

/**
 * Best-effort in-memory sliding-window rate limiter.
 *
 * NOTE: on serverless (Vercel) each warm instance keeps its own Map, so the
 * limit is per-instance, not global. It still blunts naive scrapers hitting a
 * warm instance; use a shared store (KV/Redis) if hard guarantees are needed.
 */
export const DEFAULT_LIMIT = 30;
export const DEFAULT_WINDOW_MS = 60_000;
const MAX_TRACKED_KEYS = 5_000;

const hits = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until a slot frees up (0 when allowed). */
  retryAfter: number;
}

export function rateLimit(
  key: string,
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS,
  now = Date.now()
): RateLimitResult {
  const cutoff = now - windowMs;
  const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
  }

  recent.push(now);
  hits.set(key, recent);

  if (hits.size > MAX_TRACKED_KEYS) {
    for (const [k, v] of hits) {
      if (v.length === 0 || v[v.length - 1] <= cutoff) hits.delete(k);
    }
  }
  return { allowed: true, retryAfter: 0 };
}

export function resetRateLimit(): void {
  hits.clear();
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Shared guard for /api/* proxy routes. Returns a response to short-circuit
 * with (403 blocked bot, 429 rate limited) or null to proceed.
 */
export function guardApiRequest(request: Request): NextResponse | null {
  if (isBlockedBot(request.headers.get("user-agent"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const result = rateLimit(getClientIp(request));
  if (!result.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(result.retryAfter) } }
    );
  }
  return null;
}
