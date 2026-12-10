#!/usr/bin/env node
/**
 * Generates the ADMIN_PASSWORD_HASH value used by the Trestify admin console.
 *
 * Usage:
 *   node scripts/hash-password.mjs "your long password"
 *   ADMIN_PASSWORD="your long password" node scripts/hash-password.mjs
 *
 * The output format matches src/lib/auth/password.ts:
 *   pbkdf2_sha256$<iterations>$<base64url salt>$<base64url hash>
 *
 * Prefer the environment-variable form on shared machines so the password is
 * not captured in shell history.
 */
import { pbkdf2 } from "node:crypto";
import { promisify } from "node:util";

const ITERATIONS = 210_000;
const KEY_LENGTH = 32;
const SALT_BYTES = 16;
const PREFIX = "pbkdf2_sha256";

const derive = promisify(pbkdf2);

function toBase64Url(buffer) {
  return buffer.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function main() {
  const password = process.argv[2] ?? process.env.ADMIN_PASSWORD ?? "";
  if (!password) {
    console.error(
      'Missing password. Pass it as the first argument or set ADMIN_PASSWORD.\n' +
        'Example: node scripts/hash-password.mjs "a long unique passphrase"',
    );
    process.exitCode = 1;
    return;
  }
  if (password.length < 12) {
    console.error("Use at least 12 characters. Longer is better; this is the only admin credential.");
    process.exitCode = 1;
    return;
  }

  const salt = new Uint8Array(SALT_BYTES);
  globalThis.crypto.getRandomValues(salt);
  const hash = await derive(password, salt, ITERATIONS, KEY_LENGTH, "sha256");

  console.log(`${PREFIX}$${ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(hash)}`);
  console.error(
    "\nStore the line above as the ADMIN_PASSWORD_HASH secret. Do not commit it or paste it into a Sheet.",
  );
}

main().catch((error) => {
  console.error("Could not hash the password:", error);
  process.exitCode = 1;
});
