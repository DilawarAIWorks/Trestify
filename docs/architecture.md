# Trestify — Architecture & Hosting Decision Record

_Last updated: 2026-12-10_

## 1. Purpose

Trestify is an SEO-first, editorial Amazon affiliate product discovery site. Products live in Google Sheets, imagery lives in Google Drive, and visitors browse heavily themed category storefronts. The architecture optimises for four practical constraints:

1. **Commercial hosting must be compliant and cheap.** A new affiliate site can run at $0 while traffic is small and scale for ~$5/month of compute.
2. **The owner must be able to edit inventory without a CMS.** Google Sheets + Drive is the source of truth.
3. **Search performance is the growth channel.** Catalog pages must be server-rendered, fast, crawlable, and rich in original metadata.
4. **Analytics must be private and honest.** Track outbound clicks and approximate geography without storing raw IPs, and never imply that outbound clicks are Amazon sales.

## 2. Hosting decision

### Why not Vercel Hobby

Vercel's Hobby plan is restricted to personal, non-commercial projects. An affiliate site that earns commissions is commercial. Running it on Hobby risks suspension and is not an acceptable foundation for a business, even though the developer experience is excellent. Commercial use requires Vercel Pro at $20/month/seat.

### Selected stack: Cloudflare Workers + D1 + R2

| Concern | Cloudflare | Notes |
| :--- | :--- | :--- |
| Commercial use | Allowed on Workers Free | No commercial restriction |
| Compute | 100k requests/day free; 10 ms CPU per invocation; I/O wait excluded | Static asset bandwidth is unmetered |
| Paid scaling | Workers Paid $5/month: 10M requests, 30 s CPU, no per-seat fee | Predictable cost for an affiliate catalogue |
| Database | D1 free tier (SQLite at the edge) | Click events, view events, sync runs, settings, checklist |
| Media | R2 free tier with **zero egress fees** | Image cache mirrored from Drive; immutable cache headers |
| Framework fit | `@opennextjs/cloudflare` (OpenNext) runs Next.js 15 App Router | SSR, route handlers, middleware |
| Cron | Companion cron Worker triggers the protected sync endpoint | Documented in `docs/deployment-cloudflare.md` |

**Secondary viable options** (documented for completeness):

- **Self-hosted Coolify + VPS (Hetzner/DO):** cheapest at high traffic, but you own patching, backups, TLS, and uptime. Good later-stage option if the site outgrows Workers CPU limits.
- **Netlify Pro / other serverless:** commercial-compatible but generally more expensive per seat and weaker edge database story than D1.
- **Vercel Pro:** excellent tooling, $20/seat/month; unnecessary at launch when compute is otherwise near zero.

**Decision:** Cloudflare Workers + D1 + R2, with a local JSON store for developer/demo mode. This gives commercial safety, a genuine $0 launch path, edge geography headers for privacy-conscious analytics, and no image egress bill.

> Note: the public site segment is rendered dynamically (`force-dynamic`), so catalogue and settings reads always reflect D1 rather than build-time fixtures. The default OpenNext in-worker cache is unused for these routes; an R2 incremental cache only becomes relevant if statically rendered or ISR routes are added later.

## 3. System context

```text
Google Sheet (catalog) ─┐
                        ├─ Sync engine (server) ─→ Validation ─→ D1 products_cache
Google Drive (images) ──┘          │                              │
                                   ├─ Drive image allowlist ──→ D1 settings
                                   └─ sync_runs + diagnostics
                                                                    │
Visitor ─→ Next.js on Workers ─→ request-rendered pages ─→ D1 catalog read
   │            │
   │            ├─ /out/[slug] ─→ allowlist lookup ─→ D1 click_event ─→ 302 Amazon
   │            ├─ /api/track/view ─→ D1 view_event
   │            └─ /api/images/[fileId] ─→ R2 cache ─→ Drive fetch (fallback)
   │
   └─ Consent-gated GA4 (visitor analytics only)

Owner ─→ /admin (signed HttpOnly session) ─→ D1 aggregates + Google APIs
```

## 4. Data model

### `products_cache`

Stores the complete normalised `Product` document as JSON plus indexed columns for cheap reads. The cache is replace-on-sync: rows absent from the latest published sheet are removed. Amazon links are validated before they enter the cache, and image status is recorded per product.

### `click_events` / `view_events`

Append-only first-party events. Fields: product id/slug/category, UTC timestamp, approximate country/region/city from Cloudflare edge headers, device class, referrer domain, and a daily-rotating anonymous session hash (SHA-256 of IP + UA + date + server secret). **No raw IP, no user agent string, no cookies, and no cross-site identifier is stored.**

### `sync_runs`

Audit trail of every sync: counts, status, timestamps, error list, and structured diagnostics (missing image names, invalid affiliate URLs, duplicate slugs). The admin dashboard reads this table for diagnostics and history.

### `admin_settings` / `compliance_checklist`

Small key/value stores for public site settings (GA4 id, privacy toggles), Amazon promotional properties, and the persisted compliance checklist.

### Product source-of-truth contract

Required Google Sheet columns: `Product Name`, `Image Filename`, `Category`, `Affiliate Link`, `Description`, `SEO Title`, `SEO Description`, `Keywords`, `Published`, `Last Updated`.

Optional auto-detected columns: `Brand`, `Subcategory`, `Featured`, `Additional Images`, `Theme Override`, `Key Features`, `Pros`, `Cons`, `Slug`.

## 5. Theme architecture

`src/lib/themes/registry.ts` defines six token sets: `global`, `kitchen`, `electronics`, `home`, `fitness`, and a fallback `editorial` theme for Sheet-driven categories not in the registry. Each theme supplies:

- CSS custom properties for colour, surface, border, accent, radii, and focus.
- Fontshare display/body pairing.
- Shader variant and intensity.
- Editorial copy, category navigation label, and CTA label.

A route wrapper sets `data-theme`, and all theme surfaces consume the same CSS variables. This keeps one component tree while each category feels like a separate boutique publication. Palettes are contrast-checked to WCAG AA (≥4.5:1) for normal text; the Home sage accent was darkened from the reference `#6B7F6E` to `#5B6F5E` so white CTA text passes.

Shaders are canvas 2D fields (not heavy WebGL): mesh blobs for global/kitchen/home, a scanline field for electronics, and topographic contours for fitness. Each pauses via `IntersectionObserver` when off-screen and renders a static CSS gradient when `prefers-reduced-motion` is set or the browser is low-power.

## 6. Sync flow

1. Cron/manual trigger posts to `/api/admin/sync` (session) or `/api/cron/sync` (bearer `CRON_SECRET`).
2. Engine creates a `sync_runs` row with status `running`.
3. Rows are read from `Products!A:Z` through a service-account access token (RS256 JWT → OAuth token exchange).
4. Drive `Images/` folder is indexed once per sync: filename (lowercased) → file id, mime type, modified time.
5. Each row is normalised and validated with Zod. `Published` must be truthy, affiliate URL must be an Amazon domain including the configured associate tag, and required SEO fields must be non-empty.
6. Images are matched by exact filename. Matches become `/api/images/{fileId}` URLs and are recorded in an allowlist setting. Missing images keep the product but are flagged; the storefront renders a themed placeholder.
7. A SHA-256 content hash identifies changed rows. New/changed products are upserted; unchanged products are counted and left alone; rows absent from the published set are deleted from the cache.
8. On success: `sync_runs` is completed, the route cache is revalidated, and the admin sees counts plus diagnostics.
9. On failure: previous catalog remains intact; the run is marked failed with the error message.

If Google credentials are absent **and** `DEMO_MODE=true`, the engine uses the local fixture Sheet/Drive. If credentials are absent in production, the trigger fails safely with an actionable message.

## 7. Rendering and caching

| Surface | Rendering | Revalidation |
| :--- | :--- | :--- |
| Home, products, categories, guides, blog | Request-rendered (`force-dynamic` on the site segment) | No shared cache; React `cache()` dedupes reads within one request |
| Product, category, guide, and post detail pages | Request-rendered, no `generateStaticParams` | Fresh D1 read per request |
| Search | Dynamic, noindex | n/a |
| `/out/[slug]` | Dynamic route handler | `no-store` |
| `/api/images/[fileId]` | Cached CDN response | 1 year immutable (content addressed by file id + modified time in query) |
| Admin | Dynamic, noindex | n/a |

React `cache()` dedupes catalog reads inside a single render. D1 indexes cover slug, category, and event timestamps. Event volume is tiny (affiliate click-through), so aggregation happens in a shared TypeScript module after a bounded range query; this keeps local JSON and D1 behaviour identical.

## 8. Security model

- **Admin auth:** password verified with PBKDF2-SHA-256 (210k iterations, per-password salt), constant-time comparison, signed HS256 JWT in an HttpOnly/SameSite=Lax/Secure cookie, 8-hour expiry. Login is rate-limited per IP (5 attempts / 15 minutes, in-memory best effort). Production requires `ADMIN_PASSWORD_HASH` and a long random session secret.
- **Private routes:** middleware protects `/admin/*` and `/api/admin/*`; admin layouts also verify the session server-side. `/admin`, `/api`, and `/out` carry `X-Robots-Tag: noindex, nofollow`.
- **Redirect safety:** `/out/[slug]` only accepts slugs present in the published catalog. No user-supplied destination is ever used, eliminating open redirects. The outbound URL is re-validated as an Amazon domain at redirect time.
- **Cron safety:** `/api/cron/sync` requires a bearer secret and is rate-limited.
- **Image proxy safety:** file ids are checked against the Drive image allowlist produced by sync; the proxy cannot fetch arbitrary Drive files.
- **Secrets:** Google credentials and session secrets are server-only. `NEXT_PUBLIC_*` values are limited to site identity and the GA4 measurement id.
- **Analytics privacy:** no raw IPs, no third-party geo lookup service, no cross-site identifiers; GA4 loads only after explicit consent. Internal click tracking is aggregated and downloadable only from the protected admin.

## 9. SEO architecture

- Unique `generateMetadata` on every indexable route, canonical URLs from `NEXT_PUBLIC_SITE_URL`, Open Graph and Twitter cards, and a generated PNG social image.
- `app/sitemap.ts` lists static pages, categories, products, guides, and journal posts from live data; `app/robots.ts` disallows admin/API/out/search.
- JSON-LD: `Organization` + `WebSite` (with SearchAction) sitewide, `BreadcrumbList` on nested pages, `Article` on editorial pages, and conservative `Product` markup **without** fabricated `offers`, `aggregateRating`, or `review`.
- Semantic headings, breadcrumb UI, descriptive alt text, internal cross-links between products and buying guides, and no price/availability/rating claims anywhere in the UI or structured data.

## 10. Resilience

- Google API failure: sync run fails, prior catalog untouched, admin diagnostics show the error.
- Missing image: product remains visible with a themed placeholder and a diagnostic entry.
- D1 unavailable at runtime: catalog falls back to demo fixtures only when `DEMO_MODE=true`; otherwise the page returns a controlled error rather than silently serving fake products.
- Analytics write failure: click still redirects (the business action is never blocked by telemetry); the failure is logged.
- Shader failure / reduced motion / low-power: static CSS gradient.
- JS disabled: server-rendered catalog, links, disclosures, and legal pages all work; search and filters degrade to normal links.

## 11. Code map

```text
src/app/(site)/…          public storefront (home, categories, products, guides, legal)
src/app/admin/…           private console (login + protected dashboard group)
src/app/out/[slug]/…      validated outbound redirect + click logging
src/app/api/…             search, view tracking, image proxy, admin APIs, cron sync
src/components/…          navbar, footer, shaders, storefront cards, admin UI
src/lib/themes/           theme registry + tokens
src/lib/data/             clearly isolated demo fixtures
src/lib/google/           service-account auth, Sheets, Drive, GA4 Data API
src/lib/sync/             sync orchestrator + diffing + diagnostics
src/lib/db/               store interface, D1 adapter, local JSON adapter
src/lib/analytics/        range parsing, aggregation, geo, bot filtering
src/lib/auth/             password hashing, tokens, session, rate limiting
src/lib/seo/              metadata + JSON-LD builders
src/lib/ai/               provider abstraction (disabled by default)
migrations/               D1 schema
docs/                     setup, deployment, SEO, testing, roadmap
```
