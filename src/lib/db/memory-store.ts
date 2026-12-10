import type {
  ClickEvent,
  SyncRun,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";
import type { StoreAdapter } from "@/lib/db/types";

/** In-memory adapter used by tests and ephemeral tooling. */
export class MemoryStore implements StoreAdapter {
  private products: Product[] = [];
  private clicks: ClickEvent[] = [];
  private views: ViewEvent[] = [];
  private syncRuns: SyncRun[] = [];
  private settings: Record<string, string> = {};
  private checklist: Record<string, boolean> = {};

  constructor(seed?: { products?: Product[]; settings?: Record<string, string> }) {
    this.products = [...(seed?.products ?? [])];
    this.settings = { ...(seed?.settings ?? {}) };
  }

  async listProducts(): Promise<Product[]> {
    return [...this.products];
  }

  async listPublishedProducts(): Promise<Product[]> {
    return this.products.filter((product) => product.published);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return this.products.find((product) => product.slug === slug) ?? null;
  }

  async replacePublishedProducts(products: Product[]): Promise<void> {
    this.products = [...products];
  }

  async insertClicks(events: ClickEvent[]): Promise<void> {
    this.clicks.push(...events);
  }

  async insertViews(events: ViewEvent[]): Promise<void> {
    this.views.push(...events);
  }

  async listClicks(fromIso: string, toIso: string): Promise<ClickEvent[]> {
    return this.clicks.filter(
      (event) => event.createdAt >= fromIso && event.createdAt < toIso,
    );
  }

  async listViews(fromIso: string, toIso: string): Promise<ViewEvent[]> {
    return this.views.filter(
      (event) => event.createdAt >= fromIso && event.createdAt < toIso,
    );
  }

  async countClicks(): Promise<number> {
    return this.clicks.length;
  }

  async countViews(): Promise<number> {
    return this.views.length;
  }

  async pruneEventsBefore(iso: string): Promise<void> {
    this.clicks = this.clicks.filter((event) => event.createdAt >= iso);
    this.views = this.views.filter((event) => event.createdAt >= iso);
  }

  async createSyncRun(run: SyncRun): Promise<void> {
    this.syncRuns.unshift(run);
  }

  async finishSyncRun(run: SyncRun): Promise<void> {
    const index = this.syncRuns.findIndex((item) => item.id === run.id);
    if (index >= 0) this.syncRuns[index] = run;
    else this.syncRuns.unshift(run);
  }

  async listSyncRuns(limit = 20): Promise<SyncRun[]> {
    return this.syncRuns.slice(0, limit);
  }

  async getSettings(): Promise<Record<string, string>> {
    return { ...this.settings };
  }

  async setSettings(values: Record<string, string>): Promise<void> {
    this.settings = { ...this.settings, ...values };
  }

  async getChecklist(): Promise<Record<string, boolean>> {
    return { ...this.checklist };
  }

  async setChecklist(itemId: string, completed: boolean): Promise<void> {
    this.checklist[itemId] = completed;
  }
}
