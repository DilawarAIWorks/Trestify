# Cloudflare Deployment

Trestify runs on **Cloudflare Workers** with **D1** for structured data and **R2** for cached product imagery. Next.js is packaged with `@opennextjs/cloudflare`; Wrangler deploys the generated Worker.

Why Cloudflare: the Workers free tier permits commercial use, D1 covers the small relational workload, and R2 has no egress fees for cached images. See `docs/architecture.md` for the hosting decision record.

## 1. Prerequisites

- Node.js 20 or newer.
- A Cloudflare account with Workers, D1, and R2 enabled.
- `wrangler` installed through the project dev dependencies (`npx wrangler ...`).
- The production domain ready in Cloudflare DNS.

```bash
npm install
npx wrangler login
```

## 2. Create D1

```bash
npx wrangler d1 create trestify-db
```

Copy the returned `database_id` into `wrangler.jsonc`:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "trestify-db",
    "database_id": "YOUR_REAL_DATABASE_ID",
    "migrations_dir": "migrations"
  }
]
```

Apply the schema remotely:

```bash
npm run db:migrate:remote
```

For local development:

```bash
npm run db:migrate:local
```

## 3. Create R2

```bash
npx wrangler r2 bucket create trestify-images
```

The binding is already declared in `wrangler.jsonc` as `IMAGES`. R2 is optional at runtime: if the binding is absent or a write fails, the image proxy falls back to Google Drive. The bucket is still recommended so repeat visitors receive cached bytes from Cloudflare instead of re-fetching Drive.

## 4. Set Worker secrets

Never put secrets in `wrangler.jsonc` or a committed `.env` file. Use:

```bash
npx wrangler secret put NEXT_PUBLIC_SITE_URL
npx wrangler secret put NEXT_PUBLIC_SITE_NAME
npx wrangler secret put NEXT_PUBLIC_CONTACT_EMAIL
npx wrangler secret put AMAZON_ASSOCIATE_TAG
npx wrangler secret put ADMIN_PASSWORD_HASH
npx wrangler secret put ADMIN_SESSION_SECRET
npx wrangler secret put CRON_SECRET
npx wrangler secret put GOOGLE_SERVICE_ACCOUNT_JSON
npx wrangler secret put GOOGLE_SHEET_ID
npx wrangler secret put GOOGLE_SHEET_TAB
npx wrangler secret put GOOGLE_DRIVE_IMAGES_FOLDER_ID
npx wrangler secret put NEXT_PUBLIC_GA_MEASUREMENT_ID
npx wrangler secret put GA4_PROPERTY_ID
```

Notes:

- `NEXT_PUBLIC_*` values must be present at build time to be inlined into the client bundle. For a reproducible production build, also export them in the build environment (for example a local `.env.production` that is not committed) before running `npm run cf:build`. The server-rendered pages read the runtime environment, but client code needs the build-time value.
- Generate `ADMIN_SESSION_SECRET` with at least 32 random characters.
- Generate `ADMIN_PASSWORD_HASH` with `npm run hash-password`; do not use plaintext `ADMIN_PASSWORD` in production.
- `CRON_SECRET` should be a long random value. The cron trigger sends it as a bearer token.
- Set `DEMO_MODE=false` in `wrangler.jsonc` (already the default there) or as a Worker variable. Never leave demo mode on in production.

## 5. Build and deploy

```bash
npm run typecheck
npm run test
npm run cf:build
npm run cf:deploy
```

`cf:build` generates `.open-next/worker.js` and `.open-next/assets`. `cf:deploy` uploads the Worker and static assets.

Local Worker preview:

```bash
npm run cf:preview
```

## 6. Custom domain and DNS

1. Add the domain to Cloudflare.
2. In the Workers dashboard, open the `trestify` Worker → **Settings → Domains & Routes**.
3. Add a custom domain such as `trestify.com` and `www.trestify.com`.
4. Set `NEXT_PUBLIC_SITE_URL=https://trestify.com` and rebuild if the canonical URL was inlined at build time.
5. Force HTTPS and choose a redirect rule for `www` if desired. Use one canonical host consistently in metadata, sitemap, and Search Console.

## 7. Scheduled sync

The application exposes `POST /api/cron/sync` with a bearer secret. It fails closed when `CRON_SECRET` is unset. A small companion Worker can call it on a schedule:

```js
export default {
  async scheduled(_event, env) {
    const response = await fetch(`${env.TRESTIFY_URL}/api/cron/sync`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
    });
    if (!response.ok) {
      console.error("Trestify cron sync failed", response.status, await response.text());
    }
  },
};
```

Create it separately:

```bash
npx wrangler init trestify-cron
cd trestify-cron
npx wrangler secret put CRON_SECRET
npx wrangler secret put TRESTIFY_URL   # https://trestify.com
```

Add a trigger in the cron Worker's `wrangler.jsonc`:

```jsonc
"triggers": {
  "crons": ["0 6 * * *"]
}
```

That runs daily at 06:00 UTC. The manual **Sync now** button in `/admin/sync` uses the same engine.

Alternatively, call the endpoint from any scheduler that can send an `Authorization: Bearer ...` header. Do not expose the secret in a browser or query string.

## 8. Data retention

The admin settings page stores a retention preference and the database exposes `pruneEventsBefore`. Wire the preference to a scheduled cleanup once you are satisfied with retention policy:

```sql
DELETE FROM click_events WHERE created_at < ?;
DELETE FROM view_events  WHERE created_at < ?;
```

Run cleanup from a trusted server or cron Worker. Never delete `sync_runs` unless you deliberately want to lose the audit trail.

## 9. Post-deploy verification

- [ ] `https://YOUR_DOMAIN/` renders the storefront.
- [ ] `/products`, all four category pages, and a product page render.
- [ ] `/out/<slug>` returns a `302` to the correct tagged Amazon URL.
- [ ] Unknown slug on `/out/<unknown>` returns `404` and never redirects.
- [ ] `/admin` redirects to `/admin/login` without a session.
- [ ] `/api/admin/products`-style requests return `401` without a session.
- [ ] Login works; the session cookie is `HttpOnly`, `Secure`, `SameSite=Lax`.
- [ ] Manual sync succeeds and diagnostics are readable.
- [ ] Product images load through `/api/images/[fileId]` and are cached by R2.
- [ ] `/sitemap.xml` and `/robots.txt` use the production domain.
- [ ] `/admin`, `/api`, and `/out` send `X-Robots-Tag: noindex, nofollow`.
- [ ] GA4 loads only after consent.
- [ ] `DEMO_MODE` is false and no fixture products are visible.

## 10. Rollback and operations

- Keep the previous Worker version in the Cloudflare dashboard; roll back there if a deploy regresses.
- D1 migrations are additive in this project. Back up the database before future destructive migrations (`npx wrangler d1 export`).
- Rotate secrets if a laptop is lost or a key appears in logs.
- Watch Worker errors and D1 query volume in the Cloudflare dashboard.
- Public routes are request-rendered, so a sync is visible immediately on the next request; no ISR or R2 incremental cache configuration is required. If you add static or ISR routes later, review `open-next.config.ts` and the `@opennextjs/cloudflare` cache documentation first.
