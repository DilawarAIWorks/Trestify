interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

function sweep(now: number): void {
  if (buckets.size < MAX_KEYS) return;
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Best-effort in-memory rate limit. On Cloudflare Workers this is per-isolate;
 * it is a spam damper, not a billing firewall. The edge platform's own WAF and
 * rate-limiting rules remain the outer layer.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }
  existing.count += 1;
  const allowed = existing.count <= limit;
  return {
    allowed,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

const loginFailures = new Map<string, Bucket>();
const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export function checkLoginAllowed(key: string): RateLimitResult {
  const now = Date.now();
  const bucket = loginFailures.get(key);
  if (!bucket || bucket.resetAt <= now) {
    return { allowed: true, remaining: LOGIN_LIMIT, retryAfterSeconds: 0 };
  }
  return {
    allowed: bucket.count < LOGIN_LIMIT,
    remaining: Math.max(0, LOGIN_LIMIT - bucket.count),
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const bucket = loginFailures.get(key);
  if (!bucket || bucket.resetAt <= now) {
    loginFailures.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    bucket.count += 1;
  }
}

export function clearLoginFailures(key: string): void {
  loginFailures.delete(key);
}
