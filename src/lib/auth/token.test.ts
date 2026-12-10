import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth/token";

const ORIGINAL_SECRET = process.env.ADMIN_SESSION_SECRET;

beforeAll(() => {
  process.env.ADMIN_SESSION_SECRET = "test-session-secret-".padEnd(48, "x");
});

afterAll(() => {
  if (ORIGINAL_SECRET === undefined) {
    delete process.env.ADMIN_SESSION_SECRET;
  } else {
    process.env.ADMIN_SESSION_SECRET = ORIGINAL_SECRET;
  }
});

describe("admin session tokens", () => {
  it("issues and verifies a short-lived signed session", async () => {
    const token = await createSessionToken();
    expect(token.split(".")).toHaveLength(3);
    await expect(verifySessionToken(token)).resolves.toBe(true);
  });

  it("rejects tampered, empty, and malformed tokens", async () => {
    const token = await createSessionToken();
    await expect(verifySessionToken(`${token}x`)).resolves.toBe(false);
    await expect(verifySessionToken("not-a-jwt")).resolves.toBe(false);
    await expect(verifySessionToken(null)).resolves.toBe(false);
    await expect(verifySessionToken(undefined)).resolves.toBe(false);
  });
});
