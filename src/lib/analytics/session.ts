/**
 * Daily-rotating pseudonymous session hash.
 *
 * The raw IP is only held in memory long enough to compute this digest. We use
 * a server secret + date so the same visitor cannot be linked across days, and
 * we never store the IP, the user-agent, or a cross-site identifier.
 */
export async function hashSession(
  ip: string | null,
  userAgent: string | null,
  purpose: string,
): Promise<string> {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ANALYTICS_SALT ||
    "trestify-local-analytics-salt";
  const day = new Date().toISOString().slice(0, 10);
  const input = `${ip || "unknown"}|${userAgent || "unknown"}|${day}|${purpose}|${secret}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (const byte of bytes.slice(0, 16)) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

export function getClientIp(headers: Headers): string | null {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return null;
}
