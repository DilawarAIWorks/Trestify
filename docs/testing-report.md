# Testing Report

_Last updated: 2026-12-10_

## Status

On 10 December 2026, TypeScript and ESLint passed. Vitest passed 62 tests across 13 files. The OpenNext build completed the Next.js production build and generated `.open-next/worker.js`. Shared first-load JavaScript was 103 kB.

The rendered demo catalogue audit checked all 35 sitemap URLs and 32 affiliate CTAs. Each URL returned 200 with a matching canonical. Product pages included Product JSON-LD, and pages with affiliate links displayed the disclosure and required link attributes. The audit ran against the production request handler in-process because the shell denied loopback HTTP connections.

Headless Edge rendered the homepage, product listing and four primary category pages at 375, 768 and 1440 px. All 18 static HTML and CSS layouts fit horizontally. Interactive behavior, external font loading and performance measurements remain open.

The local D1 migration ledger contains `0001_init.sql`. OpenCode’s previous Worker preview recorded 200 for the homepage and products, 307 for unauthenticated admin navigation and 401 for unauthenticated admin sync. Its Next.js smoke checks recorded a 302 for a catalogue redirect and 404 for unknown slugs.

## Test runner

- Runner: Vitest 3.2.7, Node environment.
- Config: `vitest.config.ts`.
- Pattern: `src/**/*.test.ts`.
- Alias: `@` → `src`; `server-only` is aliased to `src/test/server-only.ts` for Node tests.
- Command: `npm run test`.

## Automated tests written

| File | Coverage |
| :--- | :--- |
| `src/lib/slug.test.ts` | Accents, apostrophes, ampersands, empty input, truncation, unique suffixes, slug validity. |
| `src/lib/amazon.test.ts` | Full Amazon URLs, smile/www hosts, lookalike-host rejection, shortener rejection, protocol rejection, tag match, malformed tags. |
| `src/lib/analytics/range.test.ts` | Presets, default range, array params, inclusive custom dates, reversed dates, invalid/oversized fallback, previous range. |
| `src/lib/analytics/aggregate.test.ts` | Totals, CTR, unique sessions, daily series, product/category/country/city/device/referrer grouping, high-view/low-click, empty summary. |
| `src/lib/analytics/geo.test.ts` | Edge country normalisation, placeholder country rejection, control-character stripping, device classification, bot detection, referrer hostname, country display names. |
| `src/lib/themes/registry.test.ts` | Six complete token sets, curated category mapping, editorial fallback, theme fallback, primary categories, Sheet-driven category definition. |
| `src/lib/seo/jsonld.test.ts` | Conservative `Product` markup with no offers, price, availability, rating, or review; canonical URL; breadcrumb positions. |
| `src/lib/google/sheets.test.ts` | Header normalisation, valid row mapping, list splitting, theme/slug normalisation, invalid-row collection, blank-row skipping, missing-column and empty-sheet errors. |
| `src/lib/google/drive.test.ts` | Case-insensitive exact matching, basename fallback, blank/unknown filename handling. |
| `src/lib/auth/password.test.ts` | PBKDF2 hash format, correct-password verification, wrong-password rejection, malformed-hash rejection. |
| `src/lib/auth/token.test.ts` | JWT creation and verification, tampered/malformed/empty token rejection. |
| `src/lib/sync/engine.test.ts` | Demo-source sync, validation, image resolution, publish, sync-run persistence, idempotent second run. |
| `src/app/out/[slug]/route.test.ts` | GET redirect and click attribution, HEAD preview without a click, unknown product. |

The sync suite also exercises Google Sheets rate limiting, Drive failure, catalogue updates, unpublishing, affiliate tag mismatches and clearing obsolete image permissions using mocked providers.

## Repeat verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run cf:build`. To repeat the rendered audit against a running demo, use `node scripts/check-storefront.mjs http://127.0.0.1:3000`.

In this Windows sandbox, the successful build used a project-local temporary directory under `.wrangler/build-temp` for both `TEMP` and `TMP`, and `UV_THREADPOOL_SIZE=1`. These settings avoided an invalid temporary config import and intermittent directory creation failures.

## Manual checks still required

Repeat the following on the deployment with real configuration. Interactive checks also require a browser session.

- Unauthenticated `/admin` redirect and `/api/admin/*` `401`.
- Login rate limiting and session expiry.
- `/out/[slug]` allowlist lookup, `302`, click recording, and invalid-slug `404`.
- Open-redirect attempts against `/out/[slug]`.
- Cloudflare edge geography headers in production.
- R2 image cache hit/miss behaviour.
- A real Google Sheets + Drive sync with valid, missing-image, invalid-URL, unpublished, and duplicate-slug rows.
- Sitemap and robots output on the production domain.
- Canonical, Open Graph, Twitter, and JSON-LD output in the rendered HTML.
- Mobile layouts at 375 px, 768 px, and 1440 px.
- Keyboard navigation, focus states, skip link, search dialog, and mobile drawer.
- `prefers-reduced-motion` shader fallback.
- Contrast of all themed CTA and body pairs.
- GA4 consent grant/decline in a private window.
- CSV download for each dataset and range.
- Compliance checklist persistence and automatic warnings.
- Settings save, validation errors, and public analytics change.

## Production dependencies

The live Google catalogue, Cloudflare resources, GA4 configuration, owner’s affiliate tag and production domain still require verification. The isolated Wrangler migration rerun stopped at a local fetch error. The existing migration ledger was checked separately.

## Release gate

Do not present Trestify as production-ready until:

- typecheck and build pass,
- the Vitest suite passes,
- a real sync succeeds,
- the admin auth and redirect checks pass on the deployed Worker,
- `DEMO_MODE` is false,
- Search Console and Amazon Associates requirements are reviewed by the owner.

## Vercel production checks on 13 December 2026

The live deployment of 2a7c5ff at https://trestify-store.vercel.app supersedes the earlier Cloudflare deployment plan. All 22 product pages had a heading, a loaded product image, the affiliate disclosure and a sponsored link matching the product slug. Checks stopped before outbound navigation. The catalogue had no horizontal overflow at 375, 768 and 1440 pixels. Category filters returned 11 beauty products, 10 fashion items and one electronics item. A search for velvet in Fashion returned one result.

The local suite passed 64 tests. These checks do not measure field Core Web Vitals or verify Amazon inventory. Admin persistence on Vercel still requires durable storage.

## December 13 catalogue and browser follow-up

[Actions run 4](https://github.com/DilawarAIWorks/Trestify/actions/runs/49124908937) refreshed the Google catalogue successfully. The 25 published Pin entries represent 24 distinct ASINs. The wine red dress has both an image Pin and a video Pin. Both newly added products had 1600 × 1200 images and matching outbound links in production. The contact page, privacy page and footer displayed the configured public email.

[PageSpeed report](https://pagespeed.web.dev/analysis/https-trestify-store-vercel-app/o2h4rn5db5jrl7ykpyuagj?form_factor=mobile) before tuning, Lighthouse 13.7.0. Both devices scored 100 for accessibility, best practices and SEO.

| Device | Performance | FCP | LCP | Blocking time | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 88 | 1.7 s | 3.5 s | 10 ms | 0.019 |
| Desktop | 98 | 0.5 s | 0.9 s | 40 ms | 0.016 |

Real-user metrics were unavailable. Keyboard testing verified the skip link, Shop menu and Ctrl+K. Escape lost focus during dismissal, prompting a focus restoration change. The animation scheduler passed nine local mocked checks for reduced motion, off-screen suspension, visibility, duplicate frames and disposal.
