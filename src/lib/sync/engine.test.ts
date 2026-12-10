import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as sheets from "@/lib/google/sheets";
import * as drive from "@/lib/google/drive";
import { resolveSyncSource } from "@/lib/sync/sources";
import { runSync } from "@/lib/sync/engine";
import type { StoreAdapter } from "@/lib/db/types";
import type { ClickEvent, SyncRun, ViewEvent } from "@/types/analytics";
import type { Product } from "@/types/product";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";

const ORIGINAL_DEMO_MODE = process.env.DEMO_MODE;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

beforeAll(() => {
  process.env.DEMO_MODE = "true";
});

afterAll(() => {
  if (ORIGINAL_DEMO_MODE === undefined) {
    delete process.env.DEMO_MODE;
  } else {
    process.env.DEMO_MODE = ORIGINAL_DEMO_MODE;
  }
});

function createMemoryStore() {
  let products: Product[] = [];
  let views: ViewEvent[] = [];
  let clicks: ClickEvent[] = [];
  let settings: Record<string, string> = {};
  let checklist: Record<string, boolean> = {};
  const runs = new Map<string, SyncRun>();

  const store: StoreAdapter = {
    async listProducts() {
      return [...products];
    },
    async listPublishedProducts() {
      return products.filter((product) => product.published);
    },
    async getProductBySlug(slug) {
      return products.find((product) => product.slug === slug) ?? null;
    },
    async replacePublishedProducts(next) {
      products = [...next];
    },
    async insertClicks(events) {
      clicks = [...clicks, ...events];
    },
    async insertViews(events) {
      views = [...views, ...events];
    },
    async listClicks(fromIso, toIso) {
      return clicks.filter(
        (event) => event.createdAt >= fromIso && event.createdAt < toIso,
      );
    },
    async listViews(fromIso, toIso) {
      return views.filter(
        (event) => event.createdAt >= fromIso && event.createdAt < toIso,
      );
    },
    async countClicks() {
      return clicks.length;
    },
    async countViews() {
      return views.length;
    },
    async pruneEventsBefore(iso) {
      views = views.filter((event) => event.createdAt >= iso);
      clicks = clicks.filter((event) => event.createdAt >= iso);
    },
    async createSyncRun(run) {
      runs.set(run.id, { ...run });
    },
    async finishSyncRun(run) {
      runs.set(run.id, { ...run });
    },
    async listSyncRuns(limit = 12) {
      return Array.from(runs.values())
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
        .slice(0, limit);
    },
    async getSettings() {
      return { ...settings };
    },
    async setSettings(values) {
      settings = { ...settings, ...values };
    },
    async getChecklist() {
      return { ...checklist };
    },
    async setChecklist(itemId, completed) {
      checklist = { ...checklist, [itemId]: completed };
    },
  };

  return {
    store,
    getProducts: () => products,
    getRuns: () => Array.from(runs.values()),
  };
}

describe("runSync (demo source)", () => {
  it("validates, resolves demo images, and publishes products", async () => {
    const memory = createMemoryStore();
    const run = await runSync({ source: "demo", store: memory.store });

    expect(run.status).not.toBe("failed");
    expect(run.source).toBe("demo");
    expect(run.errors).toEqual([]);
    expect(run.fetched).toBe(DEMO_PRODUCTS.length);
    expect(run.finishedAt).not.toBeNull();

    const products = memory.getProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products).toHaveLength(DEMO_PRODUCTS.length);
    for (const product of products) {
      expect(product.published).toBe(true);
      expect(product.source).toBe("demo");
      expect(product.imageStatus).toBe("demo");
      expect(product.image.startsWith("/demo/")).toBe(true);
      expect(product.affiliateUrl).toContain("tag=");
    }

    expect(memory.getRuns()).toHaveLength(1);
    expect(memory.getRuns()[0].status).not.toBe("running");
  });

  it("is idempotent on a second run with unchanged fixtures", async () => {
    const memory = createMemoryStore();
    const first = await runSync({ source: "demo", store: memory.store });
    const second = await runSync({ source: "demo", store: memory.store });

    expect(first.status).not.toBe("failed");
    expect(second.status).not.toBe("failed");
    expect(second.created).toBe(0);
    expect(second.updated).toBe(0);
    expect(second.unpublished).toBe(0);
    expect(memory.getProducts()).toHaveLength(DEMO_PRODUCTS.length);
    expect(memory.getRuns()).toHaveLength(2);
  });
});

describe("Google sync", () => {
  it("keeps the previous catalogue and records a failure when Sheets is rate-limited", async () => {
    const { store } = createMemoryStore();
    await runSync({ source: "demo", store });
    const previous = await store.listProducts();
    vi.spyOn(sheets, "fetchSheetProducts").mockRejectedValue(new Error("Google Sheets read failed (429)"));
    const run = await runSync({ source: "google", store });
    expect(run.status).toBe("failed");
    expect(run.errors[0]).toContain("429");
    expect(await store.listProducts()).toEqual(previous);
    expect(await store.listSyncRuns()).toContainEqual(run);
  });

  it("updates published rows, removes unpublished items and refreshes the image allowlist", async () => {
    const { store } = createMemoryStore();
    const fixtures = await resolveSyncSource("demo").fetchRows();
    const [first, second] = fixtures.rows;
    vi.stubEnv("AMAZON_ASSOCIATE_TAG", new URL(first.input.affiliateUrl).searchParams.get("tag")!);
    const sheet = vi.spyOn(sheets, "fetchSheetProducts").mockResolvedValue({
      rows: [first, second], fetchedCount: 2, errors: [],
    });
    const images = vi.spyOn(drive, "fetchDriveImages").mockResolvedValue([{
      id: "test-drive-image", name: first.input.imageFilename,
      modifiedTime: "2026-12-01T00:00:00Z", mimeType: "image/jpeg", size: null,
    }]);
    const initial = await runSync({ source: "google", store });
    expect(initial.created).toBe(2);
    expect(JSON.parse((await store.getSettings()).drive_image_map)).toHaveProperty("test-drive-image");
    sheet.mockResolvedValue({
      fetchedCount: 3, errors: [], rows: [
        { ...first, input: { ...first.input, description: "Updated catalogue description" } },
        { ...second, input: { ...second.input, published: false } },
        { ...second, rowNumber: 4, input: { ...second.input, affiliateUrl: "https://www.amazon.com/dp/B000000000?tag=other-20" } },
      ],
    });
    images.mockRejectedValue(new Error("Drive unavailable"));
    const run = await runSync({ source: "google", store });
    expect(run).toMatchObject({ status: "partial", updated: 1, unpublished: 1, skipped: 2 });
    expect(run.diagnostics.map(item => item.type)).toContain("invalid_affiliate_url");
    expect(await store.listProducts()).toMatchObject([{ description: "Updated catalogue description", imageStatus: "missing" }]);
    expect(JSON.parse((await store.getSettings()).drive_image_map)).toEqual({});
  });
});
