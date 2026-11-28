export const UPSTREAM_USER_AGENT = "ToolNotch/2.0 (https://toolnotch.com)";

export const UPSTREAM_CACHE_CONTROL =
  "public, s-maxage=86400, stale-while-revalidate=43200";

export const UPSTREAM_CACHE_HEADERS = {
  "Cache-Control": UPSTREAM_CACHE_CONTROL,
} as const;

/**
 * GET a JSON upstream with a timeout. Resolves to the parsed body, or null on
 * non-2xx, network error, timeout or invalid JSON (callers fall through).
 */
export async function fetchJson<T = unknown>(
  url: string,
  { timeoutMs }: { timeoutMs: number }
): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": UPSTREAM_USER_AGENT,
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
  if (!res.ok) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
