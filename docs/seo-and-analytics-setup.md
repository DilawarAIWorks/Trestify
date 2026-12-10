# SEO and Analytics Setup

Trestify is built to be crawled honestly: canonical public pages, a dynamic sitemap, no fabricated commerce data, and a clear separation between outbound clicks and Amazon purchases.

## 1. Set the canonical site URL

Set `NEXT_PUBLIC_SITE_URL` to the production origin, for example:

```env
NEXT_PUBLIC_SITE_URL=https://trestify.com
```

It is used for:

- `metadataBase` and canonical URLs,
- Open Graph and Twitter card URLs,
- sitemap and robots entries,
- JSON-LD `url`, `image`, and breadcrumb items.

Use one host consistently (`https://trestify.com`, not a mix of `www` and apex). Change it before submitting the sitemap to Search Console.

## 2. What is generated automatically

| Surface | Implementation |
| :--- | :--- |
| Page titles and descriptions | `generateMetadata` per route, with the root template `%s · Trestify`. |
| Canonicals | Built from the route path and `NEXT_PUBLIC_SITE_URL`. |
| Open Graph / Twitter | Root image route at `/opengraph-image`, 1200×630 PNG. |
| Sitemap | `/sitemap.xml` from live catalogue, curated categories, guides, and posts. |
| Robots | `/robots.txt` allows public pages and blocks `/admin`, `/api`, `/out`, and `/search`. |
| JSON-LD | `Organization`, `WebSite`, `BreadcrumbList`, `Article`, and conservative `Product`. |
| 404 | Global not-found page with navigation back to the catalogue. |
| Private routes | Middleware and route headers send `X-Robots-Tag: noindex, nofollow`. |

`Product` JSON-LD deliberately omits `offers`, `price`, `availability`, `aggregateRating`, and `review`. Rich results that require offers are not pursued, because mirroring Amazon commercial data would violate the compliance boundary.

## 3. Submit to Google Search Console

1. Add the production property in <https://search.google.com/search-console>.
2. Verify ownership with DNS (recommended) or the HTML meta tag.
3. Submit `https://YOUR_DOMAIN/sitemap.xml`.
4. Use **URL Inspection** on the homepage, one category page, and one product page.
5. Confirm Googlebot sees the rendered content (Server Components and static HTML).
6. Check **Page indexing** after a few days. Search pages, `/out`, `/admin`, and `/api` should not appear.
7. Optionally submit the sitemap to Bing Webmaster Tools.

The sitemap only includes guides and posts when editorial content exists. Demo fixtures are labelled and should be replaced or hidden before launch.

## 4. GA4 consent

GA4 is optional and consent-gated:

1. Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (or save it in `/admin/settings`).
2. Set `GA4_PROPERTY_ID` for admin reporting.
3. Grant the Google service account **Viewer** access to the GA4 property.
4. Enable the **Google Analytics Data API** in the same Google Cloud project.

On the public site, the GA4 script is injected only after a visitor chooses **Allow analytics**. Declining removes the loader. The choice is stored in `localStorage` and can be changed from the privacy page.

The admin **Visitor analytics** page reads GA4 aggregate totals only when the property is configured; it also shows first-party views and clicks that do not depend on GA4.

## 5. First-party analytics

Trestify records:

- one `view_events` row per product page view,
- one `click_events` row when a visitor follows `/out/[slug]`,
- approximate country, region, and city from Cloudflare edge headers,
- device class and referrer domain,
- a daily-rotating SHA-256 session hash built from IP + user agent + date + server secret.

It does not store raw IP addresses, user-agent strings, cookies, or cross-site identifiers. Outbound clicks are interest signals, not sales, purchases, or commission.

The admin dashboard includes a permanent disclaimer and a CSV export. Exports label the data as clicks and include an `is_demo_data` column.

## 6. Admin SEO manager

`/admin/seo` audits published products for:

- missing explicit SEO titles or descriptions,
- titles and descriptions outside useful length ranges,
- duplicate titles or descriptions,
- missing images or keywords.

Length ranges are editorial heuristics, not ranking rules. The audit is meant to catch accidental omissions.

## 7. Pre-launch SEO checklist

- [ ] `NEXT_PUBLIC_SITE_URL` is the production https origin.
- [ ] Every product has a unique title, description, and image.
- [ ] No placeholder or demo copy remains.
- [ ] Buying guides and journal posts are real editorial content or intentionally absent.
- [ ] `/sitemap.xml` lists only canonical public URLs.
- [ ] `/robots.txt` blocks `/admin`, `/api`, `/out`, and `/search`.
- [ ] Canonical tags match the chosen host.
- [ ] JSON-LD validates without commerce fields.
- [ ] Open Graph image renders at 1200×630.
- [ ] 404 and error pages return useful navigation.
- [ ] Search Console verification and sitemap submission are complete.
- [ ] GA4 consent works in a private window.
- [ ] A sample `/out/[slug]` redirect is tagged correctly.
- [ ] The affiliate disclosure is visible on every affiliate page.
