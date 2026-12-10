import type {
  ClickEvent,
  SyncRun,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";

export interface StoreAdapter {
  listProducts(): Promise<Product[]>;
  listPublishedProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  replacePublishedProducts(products: Product[]): Promise<void>;

  insertClicks(events: ClickEvent[]): Promise<void>;
  insertViews(events: ViewEvent[]): Promise<void>;
  listClicks(fromIso: string, toIso: string): Promise<ClickEvent[]>;
  listViews(fromIso: string, toIso: string): Promise<ViewEvent[]>;
  countClicks(): Promise<number>;
  countViews(): Promise<number>;
  pruneEventsBefore(iso: string): Promise<void>;

  createSyncRun(run: SyncRun): Promise<void>;
  finishSyncRun(run: SyncRun): Promise<void>;
  listSyncRuns(limit?: number): Promise<SyncRun[]>;

  getSettings(): Promise<Record<string, string>>;
  setSettings(values: Record<string, string>): Promise<void>;

  getChecklist(): Promise<Record<string, boolean>>;
  setChecklist(itemId: string, completed: boolean): Promise<void>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch(statements: D1PreparedStatementLike[]): Promise<unknown>;
}

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
}

export interface R2BucketLike {
  get(key: string): Promise<R2ObjectLike | null>;
  put(
    key: string,
    value: ArrayBuffer | ReadableStream | string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } },
  ): Promise<unknown>;
}

export interface R2ObjectLike {
  body: ReadableStream;
  httpMetadata?: { contentType?: string; cacheControl?: string };
}

export interface CloudflareEnvLike {
  DB?: D1DatabaseLike;
  IMAGES?: R2BucketLike;
}
