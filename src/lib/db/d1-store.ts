import type {
  ClickEvent,
  DeviceType,
  SyncRun,
  SyncDiagnostic,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";
import type { D1DatabaseLike, D1PreparedStatementLike, StoreAdapter } from "@/lib/db/types";
import { productSchema } from "@/lib/validation/schemas";

interface ProductRow {
  payload: string;
}

interface ClickRow {
  id: string;
  product_id: string;
  slug: string;
  category: string;
  created_at: string;
  country: string | null;
  region: string | null;
  city: string | null;
  device_type: string | null;
  referrer_domain: string | null;
  session_hash: string | null;
  is_demo: number;
}

interface ViewRow {
  id: string;
  product_id: string;
  slug: string;
  category: string;
  created_at: string;
  country: string | null;
  device_type: string | null;
  session_hash: string | null;
  is_demo: number;
}

interface SyncRunRow {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: SyncRun["status"];
  source: SyncRun["source"];
  fetched: number;
  created: number;
  updated: number;
  unpublished: number;
  skipped: number;
  errors: string;
  diagnostics: string;
}

interface SettingRow {
  key: string;
  value: string;
}

interface ChecklistRow {
  item_id: string;
  completed: number;
}

function parseJsonArray<T>(value: string): T[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function toDevice(value: string | null): DeviceType {
  return value === "desktop" || value === "mobile" || value === "tablet"
    ? value
    : "unknown";
}

function rowToClick(row: ClickRow): ClickEvent {
  return {
    id: row.id,
    productId: row.product_id,
    slug: row.slug,
    category: row.category,
    createdAt: row.created_at,
    country: row.country,
    region: row.region,
    city: row.city,
    deviceType: toDevice(row.device_type),
    referrerDomain: row.referrer_domain,
    sessionHash: row.session_hash,
    isDemo: row.is_demo === 1,
  };
}

function rowToView(row: ViewRow): ViewEvent {
  return {
    id: row.id,
    productId: row.product_id,
    slug: row.slug,
    category: row.category,
    createdAt: row.created_at,
    country: row.country,
    deviceType: toDevice(row.device_type),
    sessionHash: row.session_hash,
    isDemo: row.is_demo === 1,
  };
}

function rowToSyncRun(row: SyncRunRow): SyncRun {
  return {
    id: row.id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    source: row.source,
    fetched: Number(row.fetched) || 0,
    created: Number(row.created) || 0,
    updated: Number(row.updated) || 0,
    unpublished: Number(row.unpublished) || 0,
    skipped: Number(row.skipped) || 0,
    errors: parseJsonArray<string>(row.errors),
    diagnostics: parseJsonArray<SyncDiagnostic>(row.diagnostics),
  };
}

/** Cloudflare D1 adapter. Runs on Workers and in `wrangler dev` local D1. */
export class D1Store implements StoreAdapter {
  constructor(private readonly db: D1DatabaseLike) {}

  private async productPayloads(query: string): Promise<Product[]> {
    const result = await this.db.prepare(query).all<ProductRow>();
    const rows = result.results ?? [];
    const products: Product[] = [];
    for (const row of rows) {
      try {
        const parsed = productSchema.safeParse(JSON.parse(row.payload));
        if (parsed.success) products.push(parsed.data as Product);
        else console.warn("[trestify] skipped invalid cached product payload");
      } catch {
        console.warn("[trestify] skipped corrupt cached product payload");
      }
    }
    return products;
  }

  async listProducts(): Promise<Product[]> {
    return this.productPayloads(
      "SELECT payload FROM products_cache ORDER BY updated_at DESC",
    );
  }

  async listPublishedProducts(): Promise<Product[]> {
    return this.productPayloads(
      "SELECT payload FROM products_cache WHERE published = 1 ORDER BY updated_at DESC",
    );
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const row = await this.db
      .prepare("SELECT payload FROM products_cache WHERE slug = ? LIMIT 1")
      .bind(slug)
      .first<ProductRow>();
    if (!row) return null;
    try {
      const parsed = productSchema.safeParse(JSON.parse(row.payload));
      return parsed.success ? (parsed.data as Product) : null;
    } catch {
      return null;
    }
  }

  async replacePublishedProducts(products: Product[]): Promise<void> {
    const statements: D1PreparedStatementLike[] = [
      this.db.prepare("DELETE FROM products_cache"),
    ];
    const insert = this.db.prepare(
      `INSERT INTO products_cache
        (product_id, slug, name, category, payload, content_hash, published, updated_at, synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const product of products) {
      statements.push(
        insert.bind(
          product.id,
          product.slug,
          product.name,
          product.category,
          JSON.stringify(product),
          product.contentHash,
          product.published ? 1 : 0,
          product.lastUpdated,
          product.syncedAt,
        ),
      );
    }
    for (let index = 0; index < statements.length; index += 40) {
      await this.db.batch(statements.slice(index, index + 40));
    }
  }

  async insertClicks(events: ClickEvent[]): Promise<void> {
    if (events.length === 0) return;
    const insert = this.db.prepare(
      `INSERT INTO click_events
        (id, product_id, slug, category, created_at, country, region, city, device_type, referrer_domain, session_hash, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const statements = events.map((event) =>
      insert.bind(
        event.id,
        event.productId,
        event.slug,
        event.category,
        event.createdAt,
        event.country,
        event.region,
        event.city,
        event.deviceType,
        event.referrerDomain,
        event.sessionHash,
        event.isDemo ? 1 : 0,
      ),
    );
    for (let index = 0; index < statements.length; index += 40) {
      await this.db.batch(statements.slice(index, index + 40));
    }
  }

  async insertViews(events: ViewEvent[]): Promise<void> {
    if (events.length === 0) return;
    const insert = this.db.prepare(
      `INSERT INTO view_events
        (id, product_id, slug, category, created_at, country, device_type, session_hash, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const statements = events.map((event) =>
      insert.bind(
        event.id,
        event.productId,
        event.slug,
        event.category,
        event.createdAt,
        event.country,
        event.deviceType,
        event.sessionHash,
        event.isDemo ? 1 : 0,
      ),
    );
    for (let index = 0; index < statements.length; index += 40) {
      await this.db.batch(statements.slice(index, index + 40));
    }
  }

  async listClicks(fromIso: string, toIso: string): Promise<ClickEvent[]> {
    const result = await this.db
      .prepare(
        `SELECT id, product_id, slug, category, created_at, country, region, city,
                device_type, referrer_domain, session_hash, is_demo
         FROM click_events WHERE created_at >= ? AND created_at < ?
         ORDER BY created_at ASC LIMIT 100000`,
      )
      .bind(fromIso, toIso)
      .all<ClickRow>();
    return (result.results ?? []).map(rowToClick);
  }

  async listViews(fromIso: string, toIso: string): Promise<ViewEvent[]> {
    const result = await this.db
      .prepare(
        `SELECT id, product_id, slug, category, created_at, country,
                device_type, session_hash, is_demo
         FROM view_events WHERE created_at >= ? AND created_at < ?
         ORDER BY created_at ASC LIMIT 100000`,
      )
      .bind(fromIso, toIso)
      .all<ViewRow>();
    return (result.results ?? []).map(rowToView);
  }

  async countClicks(): Promise<number> {
    const row = await this.db
      .prepare("SELECT COUNT(*) AS count FROM click_events")
      .first<{ count: number }>();
    return Number(row?.count) || 0;
  }

  async countViews(): Promise<number> {
    const row = await this.db
      .prepare("SELECT COUNT(*) AS count FROM view_events")
      .first<{ count: number }>();
    return Number(row?.count) || 0;
  }

  async pruneEventsBefore(iso: string): Promise<void> {
    await this.db.batch([
      this.db.prepare("DELETE FROM click_events WHERE created_at < ?").bind(iso),
      this.db.prepare("DELETE FROM view_events WHERE created_at < ?").bind(iso),
    ]);
  }

  async createSyncRun(run: SyncRun): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO sync_runs
          (id, started_at, finished_at, status, source, fetched, created, updated, unpublished, skipped, errors, diagnostics)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        run.id,
        run.startedAt,
        run.finishedAt,
        run.status,
        run.source,
        run.fetched,
        run.created,
        run.updated,
        run.unpublished,
        run.skipped,
        JSON.stringify(run.errors),
        JSON.stringify(run.diagnostics),
      )
      .run();
  }

  async finishSyncRun(run: SyncRun): Promise<void> {
    await this.db
      .prepare(
        `UPDATE sync_runs SET
          finished_at = ?, status = ?, fetched = ?, created = ?, updated = ?,
          unpublished = ?, skipped = ?, errors = ?, diagnostics = ?
         WHERE id = ?`,
      )
      .bind(
        run.finishedAt,
        run.status,
        run.fetched,
        run.created,
        run.updated,
        run.unpublished,
        run.skipped,
        JSON.stringify(run.errors),
        JSON.stringify(run.diagnostics),
        run.id,
      )
      .run();
  }

  async listSyncRuns(limit = 20): Promise<SyncRun[]> {
    const result = await this.db
      .prepare("SELECT * FROM sync_runs ORDER BY started_at DESC LIMIT ?")
      .bind(limit)
      .all<SyncRunRow>();
    return (result.results ?? []).map(rowToSyncRun);
  }

  async getSettings(): Promise<Record<string, string>> {
    const result = await this.db
      .prepare("SELECT key, value FROM admin_settings")
      .all<SettingRow>();
    const settings: Record<string, string> = {};
    for (const row of result.results ?? []) settings[row.key] = row.value;
    return settings;
  }

  async setSettings(values: Record<string, string>): Promise<void> {
    const entries = Object.entries(values);
    if (entries.length === 0) return;
    const now = new Date().toISOString();
    const upsert = this.db.prepare(
      `INSERT INTO admin_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    );
    const statements = entries.map(([key, value]) => upsert.bind(key, value, now));
    await this.db.batch(statements);
  }

  async getChecklist(): Promise<Record<string, boolean>> {
    const result = await this.db
      .prepare("SELECT item_id, completed FROM compliance_checklist")
      .all<ChecklistRow>();
    const checklist: Record<string, boolean> = {};
    for (const row of result.results ?? []) {
      checklist[row.item_id] = row.completed === 1;
    }
    return checklist;
  }

  async setChecklist(itemId: string, completed: boolean): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO compliance_checklist (item_id, completed, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(item_id) DO UPDATE SET completed = excluded.completed, updated_at = excluded.updated_at`,
      )
      .bind(itemId, completed ? 1 : 0, new Date().toISOString())
      .run();
  }
}
