import { NextResponse, type NextRequest } from "next/server";
import { guardAdminApi, isSameOrigin, noStoreJson } from "@/lib/auth/guard";
import { complianceUpdateSchema } from "@/lib/validation/schemas";
import { getStore } from "@/lib/db";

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

  const parsed = complianceUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid checklist update" }, 422);
  }

  try {
    const store = await getStore();
    await store.setChecklist(parsed.data.itemId, parsed.data.completed);
    return NextResponse.json(
      { ok: true, checklist: await store.getChecklist() },
      { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } },
    );
  } catch (error) {
    console.error("[trestify] checklist update failed", error);
    return noStoreJson({ error: "Could not update the checklist." }, 500);
  }
}
