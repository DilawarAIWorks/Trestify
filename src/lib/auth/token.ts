// Import the JWT-only entrypoints so middleware does not pull the JWE
// compression code (and its Edge Runtime warning) into the bundle.
import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { getAdminSessionSecret } from "@/lib/env";

export const SESSION_COOKIE = "trestify_admin";
export const SESSION_TTL_SECONDS = 8 * 60 * 60;
const ISSUER = "trestify";

function secretKey(): Uint8Array | null {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  const key = secretKey();
  if (!key) {
    throw new Error(
      "ADMIN_SESSION_SECRET is not configured. Set a 32+ character secret before using the admin console.",
    );
  }
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(ISSUER)
    .setSubject("owner")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

export async function verifySessionToken(token: string | null | undefined): Promise<boolean> {
  if (!token) return false;
  const key = secretKey();
  if (!key) return false;
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: ISSUER,
    });
    return payload.role === "admin" && payload.sub === "owner";
  } catch {
    return false;
  }
}
