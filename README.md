# Trestify

An editorial, category-diverse Amazon affiliate product discovery platform. Trestify reads its catalogue from Google Sheets, matches product imagery in Google Drive, renders four distinct category storefronts plus a Sheet-driven fallback theme, and tracks private outbound-click analytics in a protected admin console.

The storefront is deliberately honest: it never mirrors Amazon prices, ratings, availability, or review counts, and every outbound CTA is disclosed and routed through a tracked, allowlisted redirect.

## Stack

| Layer | Choice |
| :--- | :--- |
| Framework | Next.js 15 App Router, React 19, TypeScript strict |
| Styling | Tailwind CSS 3.4 + CSS custom-property themes |
| Motion | Framer Motion + canvas 2D shader fields with reduced-motion fallbacks |
| Data | Cloudflare D1 in production, local JSON store in development |
| Media | Google Drive image proxy with optional R2 cache |
| Hosting | Cloudflare Workers via `@opennextjs/cloudflare` |
| Auth | PBKDF2-SHA-256 password hash + signed HttpOnly JWT session |
| Analytics | First-party views/clicks + optional consent-gated GA4 |
| Tests | Vitest unit tests (Node environment) |

## Vercel storefront

Production defaults to the published catalogue with bundled WebP images on Vercel. Leave DEMO_MODE unset or set it to false. Set NEXT_PUBLIC_SITE_URL to the canonical origin, NEXT_PUBLIC_CONTACT_EMAIL to a monitored public inbox and AMAZON_ASSOCIATE_TAG to the tag on the published links.

With Google credentials, sheet and Drive IDs configured, the Vercel adapter uses Next's shared data cache for the validated Google catalogue and image allowlist. It refreshes on demand after an hour. An authenticated sync validates the source and invalidates the cache for the next request. The bundled snapshot covers cold starts without credentials and failed initial reads. Update the snapshot when retiring products.

Vercel without a durable store does not retain first-party analytics, admin settings or checklist changes between requests. Cloudflare D1 retains these features. Never commit the local environment or raw store.

## Quick start

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. With `DEMO_MODE=true` and no Google credentials, the site serves clearly labelled fixture products, demo guides, and seeded demo analytics.

Admin console: <http://localhost:3000/admin>. The demo fallback password is `change-me-demo-password` (only active while `DEMO_MODE=true` and no `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` is set).

To generate a real password hash:

```bash
npm run hash-password
```

Put the printed value in `ADMIN_PASSWORD_HASH` and remove `ADMIN_PASSWORD`.

## Environment

Copy `.env.example` to `.env.local`. The important groups are:

- **Public identity:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_CONTACT_EMAIL`.
- **Demo mode:** `DEMO_MODE=true` for local evaluation; set `false` for production.
- **Amazon:** `AMAZON_ASSOCIATE_TAG`. Outbound links are validated against this value.
- **Google:** service-account JSON (or client email + private key), `GOOGLE_SHEET_ID`, `GOOGLE_SHEET_TAB`, `GOOGLE_DRIVE_IMAGES_FOLDER_ID`.
- **Admin:** `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `CRON_SECRET`.
- **GA4 (optional):** `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `GA4_PROPERTY_ID`.

GA4 is consent-gated. First-party click tracking does not depend on GA4 or on analytics consent; it stores only approximate edge geography and a daily-rotating pseudonymous session hash.

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Local development server |
| `npm run build` | Production Next.js build |
| `npm run typecheck` | TypeScript without emitting |
| `npm run test` | Vitest unit suite |
| `npm run lint` | Next.js ESLint |
| `npm run hash-password` | Generate an admin password hash |
| `npm run db:migrate:local` | Apply D1 migrations to the local database |
| `npm run db:migrate:remote` | Apply D1 migrations to the remote database |
| `npm run cf:build` | Build the OpenNext Cloudflare bundle |
| `npm run cf:preview` | Preview the Worker locally |
| `npm run cf:deploy` | Deploy the Worker |

## Google Sheets contract

Required columns: `Product Name`, `Image Filename`, `Category`, `Affiliate Link`, `Description`, `SEO Title`, `SEO Description`, `Keywords`, `Published`, `Last Updated`.

Optional columns: `Brand`, `Subcategory`, `Featured`, `Additional Images`, `Theme Override`, `Key Features`, `Pros`, `Cons`, `Slug`.

Lists use `|`, `;`, or newlines; keywords also accept commas. See [`docs/google-cloud-setup.md`](docs/google-cloud-setup.md) for the full column contract and sharing steps.

## Routes

Public: `/`, `/products`, `/category/[slug]`, `/products/[slug]`, `/best`, `/best/[slug]`, `/blog`, `/blog/[slug]`, `/search`, `/about`, `/contact`, `/privacy-policy`, `/affiliate-disclosure`.

Private: `/admin` plus products, categories, sync, visitors, geo, performance, SEO, compliance, and settings sections.

Tracked outbound redirect: `/out/[slug]` — allowlist-only, `302`, `rel="sponsored nofollow noopener"` on every CTA.

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — hosting decision, data model, sync flow, caching.
- [`docs/google-cloud-setup.md`](docs/google-cloud-setup.md) — service account, Sheets, Drive, GA4 property access.
- [`docs/deployment-cloudflare.md`](docs/deployment-cloudflare.md) — D1, R2, Worker secrets, cron, custom domain.
- [`docs/seo-and-analytics-setup.md`](docs/seo-and-analytics-setup.md) — Search Console, sitemap, GA4, consent.
- [`docs/ai-automation-roadmap.md`](docs/ai-automation-roadmap.md) — disabled-by-default AI provider plan.
- [`docs/testing-report.md`](docs/testing-report.md) — tests written, commands still required, manual checks.

## Compliance

- Sitewide disclosure: “As an Amazon Associate I earn from qualifying purchases.”
- Contextual disclosure beside outbound CTAs and inside buying guides.
- No Amazon prices, stock states, ratings, review counts, or listing imagery.
- Outbound links use `rel="sponsored nofollow noopener"` and go through `/out/[slug]`.
- `/admin`, `/api`, `/out`, and search results are noindex.
- The admin compliance checklist separates mandatory requirements from recommended practice; it is not legal advice.

## Status

Local release checks passed on 10 December 2026. TypeScript and ESLint passed, all 62 tests passed, and OpenNext built the production Worker. The rendered demo catalogue passed the sitemap, canonical URL, product schema and affiliate link checks. Production configuration, a live catalogue sync, browser interaction testing and deployment verification remain open. See [the testing report](docs/testing-report.md).
