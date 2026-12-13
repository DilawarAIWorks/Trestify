import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { guardAdminApi, isSameOrigin, noStoreJson } from "@/lib/auth/guard";
import { runSync } from "@/lib/sync/engine";
import { isDemoMode } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  if (!isSameOrigin(request)) {
    return noStoreJson({ error: "Invalid origin" }, 403);
  }

  try {
    const run = process.env.VERCEL && !isDemoMode()
      ? await (await import("@/lib/db/vercel-store")).refreshCatalogue()
      : await runSync({ source: "auto" });

    // Public routes are request-rendered, but the site layout reads settings
    // and the catalogue through React `cache()`. Clear the layout cache so any
    // cached render artefacts are refreshed after a sync in every runtime.
    try {
      revalidatePath("/", "layout");
    } catch (error) {
      console.error("[trestify] revalidation after sync failed", error);
    }

    return NextResponse.json(
      {
        ok: run.status !== "failed",
        run,
        demoMode: isDemoMode(),
      },
      {
        status: run.status === "failed" ? 500 : 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  } catch (error) {
    console.error("[trestify] admin sync failed", error);
    return noStoreJson(
      {
        error:
          error instanceof Error
            ? error.message
            : "The sync failed before it could start.",
      },
      500,
    );
  }
}
