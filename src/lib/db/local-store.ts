import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  ClickEvent,
  SyncRun,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";
import type { StoreAdapter } from "@/lib/db/types";

interface LocalDb {
  products: Product[];
  clicks: ClickEvent[];
  views: ViewEvent[];
  syncRuns: SyncRun[];
  settings: Record<string, string>;
  checklist: Record<string, boolean>;
}

function emptyDb(): LocalDb {
  return {
    products: [],
    clicks: [],
    views: [],
    syncRuns: [],
    settings: {},
    checklist: {},
  };
}

function normaliseDb(input: Partial<LocalDb> | null): LocalDb {
  const base = emptyDb();
  if (!input || typeof input !== "object") return base;
  return {
    products: Array.isArray(input.products) ? input.products : [],
    clicks: Array.isArray(input.clicks) ? input.clicks : [],
    views: Array.isArray(input.views) ? input.views : [],
    syncRuns: Array.isArray(input.syncRuns) ? input.syncRuns : [],
    settings:
      input.settings && typeof input.settings === "object" ? input.settings : {},
    checklist:
      input.checklist && typeof input.checklist === "object" ? input.checklist : {},
  };
}

/**
 * Local developer adapter. Persists a single JSON document under .data/
 * (gitignored). Not used on Cloudflare — the D1 adapter is selected there.
 */
export class LocalStore implements StoreAdapter {
  private readonly filePath: string;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(filePath?: string) {
    this.filePath =
      filePath ||
      process.env.LOCAL_STORE_PATH ||
      path.join(process.cwd(), ".data", "trestify.json");
  }

  private async read(): Promise<LocalDb> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      return normaliseDb(JSON.parse(raw) as Partial<LocalDb>);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT") return emptyDb();
      // A corrupt local store should not take the site down in demo mode.
      console.error("[trestify] local store read failed", error);
      return emptyDb();
    }
  }

  private async write(db: LocalDb): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    await writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await rename(tmp, this.filePath);
  }

  private mutate<T>(mutator: (db: LocalDb) => T | Promise<T>): Promise<T> {
    const next = this.writeQueue.then(async () => {
      const db = await this.read();
      const result = await mutator(db);
      await this.write(db);
      return result;
    });
    this.writeQueue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async listProducts(): Promise<Product[]> {
    return (await this.read()).products;
  }

  async listPublishedProducts(): Promise<Product[]> {
    return (await this.read()).products.filter((product) => product.published);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const db = await this.read();
    return db.products.find((product) => product.slug === slug) ?? null;
  }

  async replacePublishedProducts(products: Product[]): Promise<void> {
    await this.mutate((db) => {
      db.products = products;
    });
  }

  async insertClicks(events: ClickEvent[]): Promise<void> {
    if (events.length === 0) return;
    await this.mutate((db) => {
      db.clicks.push(...events);
    });
  }

  async insertViews(events: ViewEvent[]): Promise<void> {
    if (events.length === 0) return;
    await this.mutate((db) => {
      db.views.push(...events);
    });
  }

  async listClicks(fromIso: string, toIso: string): Promise<ClickEvent[]> {
    const db = await this.read();
    return db.clicks.filter(
      (event) => event.createdAt >= fromIso && event.createdAt < toIso,
    );
  }

  async listViews(fromIso: string, toIso: string): Promise<ViewEvent[]> {
    const db = await this.read();
    return db.views.filter(
      (event) => event.createdAt >= fromIso && event.createdAt < toIso,
    );
  }

  async countClicks(): Promise<number> {
    return (await this.read()).clicks.length;
  }

  async countViews(): Promise<number> {
    return (await this.read()).views.length;
  }

  async pruneEventsBefore(iso: string): Promise<void> {
    await this.mutate((db) => {
      db.clicks = db.clicks.filter((event) => event.createdAt >= iso);
      db.views = db.views.filter((event) => event.createdAt >= iso);
    });
  }

  async createSyncRun(run: SyncRun): Promise<void> {
    await this.mutate((db) => {
      db.syncRuns.unshift(run);
      db.syncRuns = db.syncRuns.slice(0, 100);
    });
  }

  async finishSyncRun(run: SyncRun): Promise<void> {
    await this.mutate((db) => {
      const index = db.syncRuns.findIndex((item) => item.id === run.id);
      if (index >= 0) db.syncRuns[index] = run;
      else db.syncRuns.unshift(run);
    });
  }

  async listSyncRuns(limit = 20): Promise<SyncRun[]> {
    const db = await this.read();
    return db.syncRuns.slice(0, limit);
  }

  async getSettings(): Promise<Record<string, string>> {
    return (await this.read()).settings;
  }

  async setSettings(values: Record<string, string>): Promise<void> {
    await this.mutate((db) => {
      db.settings = { ...db.settings, ...values };
    });
  }

  async getChecklist(): Promise<Record<string, boolean>> {
    return (await this.read()).checklist;
  }

  async setChecklist(itemId: string, completed: boolean): Promise<void> {
    await this.mutate((db) => {
      db.checklist = { ...db.checklist, [itemId]: completed };
    });
  }
}
