import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { guardAdminApi, isSameOrigin, noStoreJson } from "@/lib/auth/guard";
import { settingsInputSchema } from "@/lib/validation/schemas";
import { saveStoredSettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const denied = await guardAdminApi();
  if (denied) return denied;
  if (!isSameOrigin(request)) {
    return noStoreJson({ error: "Invalid origin" }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: "Invalid JSON body" }, 400);
  }

  const parsed = settingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson(
      {
        error: "Some settings are invalid.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      422,
    );
  }

  try {
    const settings = await saveStoredSettings(parsed.data);
    revalidatePath("/", "layout");
    return NextResponse.json(
      { ok: true, settings },
      { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } },
    );
  } catch (error) {
    console.error("[trestify] settings save failed", error);
    return noStoreJson({ error: "Could not save settings." }, 500);
  }
}
