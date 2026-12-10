import "server-only";
import { SignJWT, importPKCS8 } from "jose";
import { isGoogleConfigured } from "@/lib/env";

interface ServiceAccount {
  clientEmail: string;
  privateKey: string;
  projectId?: string;
}

export class GoogleConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleConfigurationError";
  }
}

const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

interface CachedToken {
  token: string;
  expiresAt: number;
}

const tokenCache = new Map<string, CachedToken>();

function parseServiceAccountJson(raw: string): ServiceAccount {
  const parsed = JSON.parse(raw) as {
    client_email?: string;
    private_key?: string;
    project_id?: string;
  };
  if (!parsed.client_email || !parsed.private_key) {
    throw new GoogleConfigurationError(
      "GOOGLE_SERVICE_ACCOUNT_JSON is missing client_email or private_key",
    );
  }
  return {
    clientEmail: parsed.client_email,
    privateKey: parsed.private_key,
    projectId: parsed.project_id,
  };
}

export function getServiceAccount(): ServiceAccount | null {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      return parseServiceAccountJson(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    } catch (error) {
      throw new GoogleConfigurationError(
        `Could not parse GOOGLE_SERVICE_ACCOUNT_JSON: ${
          error instanceof Error ? error.message : "invalid JSON"
        }`,
      );
    }
  }

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (clientEmail && rawKey) {
    return {
      clientEmail,
      privateKey: rawKey.replace(/\\n/g, "\n"),
    };
  }
  return null;
}

export async function getGoogleAccessToken(scopes: string[]): Promise<string> {
  if (!isGoogleConfigured()) {
    throw new GoogleConfigurationError(
      "Google service account credentials are not configured. Add GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY.",
    );
  }
  const cacheKey = scopes.slice().sort().join(" ");
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() + 60_000) {
    return cached.token;
  }

  const account = getServiceAccount();
  if (!account) {
    throw new GoogleConfigurationError("Google service account credentials are incomplete.");
  }

  const key = await importPKCS8(account.privateKey, "RS256");
  const assertion = await new SignJWT({ scope: scopes.join(" ") })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(account.clientEmail)
    .setSubject(account.clientEmail)
    .setAudience(TOKEN_ENDPOINT)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);

  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Google service account token exchange failed (${response.status})${
        detail ? `: ${detail.slice(0, 300)}` : ""
      }`,
    );
  }

  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) {
    throw new Error("Google token response did not include an access token");
  }

  const expiresIn = Number(payload.expires_in) || 3600;
  tokenCache.set(cacheKey, {
    token: payload.access_token,
    expiresAt: Date.now() + expiresIn * 1000,
  });
  return payload.access_token;
}

export function clearGoogleTokenCache(): void {
  tokenCache.clear();
}
