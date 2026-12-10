import { isDemoMode } from "@/lib/env";

const ITERATIONS = 210_000;
const KEY_LENGTH_BITS = 256;
const SALT_BYTES = 16;
const PREFIX = "pbkdf2_sha256";

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const withPadding = padded + "=".repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(withPadding);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a[index] ^ b[index];
  }
  return diff === 0;
}

async function deriveHash(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      // Copy into an ArrayBuffer-backed view; `Uint8Array` may otherwise be
      // typed over `ArrayBufferLike` and rejected as a Web Crypto salt.
      salt: new Uint8Array(salt),
      iterations,
      hash: "SHA-256",
    },
    key,
    KEY_LENGTH_BITS,
  );
  return new Uint8Array(bits);
}

/** Creates `pbkdf2_sha256$iterations$salt$hash` for ADMIN_PASSWORD_HASH. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await deriveHash(password, salt, ITERATIONS);
  return `${PREFIX}$${ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(hash)}`;
}

export async function verifyPasswordHash(
  password: string,
  encoded: string,
): Promise<boolean> {
  const parts = encoded.split("$");
  if (parts.length !== 4 || parts[0] !== PREFIX) return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 100_000) return false;
  try {
    const salt = fromBase64Url(parts[2]);
    const expected = fromBase64Url(parts[3]);
    const actual = await deriveHash(password, salt, iterations);
    return constantTimeEqual(actual, expected);
  } catch {
    return false;
  }
}

function getAdminCredential():
  | { type: "hash"; value: string }
  | { type: "plain"; value: string }
  | null {
  if (process.env.ADMIN_PASSWORD_HASH) {
    return { type: "hash", value: process.env.ADMIN_PASSWORD_HASH };
  }
  if (process.env.ADMIN_PASSWORD) {
    return { type: "plain", value: process.env.ADMIN_PASSWORD };
  }
  if (isDemoMode()) {
    // Documented demo-only fallback so the console works before .env.local is
    // created. It is never active in production unless DEMO_MODE is true.
    return { type: "plain", value: "change-me-demo-password" };
  }
  return null;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const credential = getAdminCredential();
  if (!credential) return false;
  if (credential.type === "hash") {
    return verifyPasswordHash(password, credential.value);
  }
  const encoder = new TextEncoder();
  return constantTimeEqual(encoder.encode(password), encoder.encode(credential.value));
}
