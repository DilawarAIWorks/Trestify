import { describe, expect, it } from "vitest";
import { hashPassword, verifyPasswordHash } from "@/lib/auth/password";

describe("admin password hashing", () => {
  it("creates a PBKDF2 hash and verifies the matching password", async () => {
    const encoded = await hashPassword("correct horse battery staple");
    expect(encoded.startsWith("pbkdf2_sha256$210000$")).toBe(true);
    expect(encoded.split("$")).toHaveLength(4);
    await expect(
      verifyPasswordHash("correct horse battery staple", encoded),
    ).resolves.toBe(true);
  });

  it("rejects a wrong password and malformed hashes", async () => {
    const encoded = await hashPassword("a long test password");
    await expect(verifyPasswordHash("a different password", encoded)).resolves.toBe(
      false,
    );
    await expect(verifyPasswordHash("a long test password", "garbage")).resolves.toBe(
      false,
    );
    await expect(
      verifyPasswordHash(
        "a long test password",
        "pbkdf2_sha256$1000$c2FsdA$aGFzaA",
      ),
    ).resolves.toBe(false);
  });
});
