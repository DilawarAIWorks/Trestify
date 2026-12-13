import { NextResponse, type NextRequest } from "next/server";
import { runSync } from "@/lib/sync/engine";
import { getCronSecret, isDemoMode } from "@/lib/env";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NOINDEX_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function authorized(request: NextRequest): boolean {
  const secret = getCronSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  // Length check first; both values are server-held, never user data.
  if (header.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index += 1) {
    mismatch |= header.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return mismatch === 0;
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NOINDEX_HEADERS },
    );
  }

  try {
    const run = process.env.VERCEL && !isDemoMode()
      ? await (await import("@/lib/db/vercel-store")).refreshCatalogue()
      : await runSync({ source: "auto" });
    try {
      revalidatePath("/", "layout");
    } catch (error) {
      console.error("[trestify] cron revalidation failed", error);
    }
    return NextResponse.json(
      { ok: run.status !== "failed", run },
      {
        status: run.status === "failed" ? 500 : 200,
        headers: NOINDEX_HEADERS,
      },
    );
  } catch (error) {
    console.error("[trestify] cron sync failed", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Cron sync failed",
      },
      { status: 500, headers: NOINDEX_HEADERS },
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Use POST with a bearer CRON_SECRET." },
    { status: 405, headers: { ...NOINDEX_HEADERS, Allow: "POST" } },
  );
}
