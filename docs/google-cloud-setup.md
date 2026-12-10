# Google Cloud Setup

Trestify uses one Google service account for three optional jobs:

1. Read the product Sheet.
2. Read images from a Drive folder (and cache them through `/api/images/[fileId]`).
3. Read GA4 aggregate reports in the admin console (optional).

The service account belongs to the site owner. It never runs in the browser and its private key is stored only as a server-side secret.

## 1. Create the project and service account

1. Open <https://console.cloud.google.com/> and create a project, for example `trestify-production`.
2. Go to **APIs & Services → Library** and enable:
   - **Google Sheets API**
   - **Google Drive API**
   - **Google Analytics Data API** (only if you want GA4 reports in `/admin/visitors`)
3. Go to **APIs & Services → Credentials → Create credentials → Service account**.
4. Name it `trestify-sync`, create it, then open the service account and choose **Keys → Add key → Create new key → JSON**.
5. Download the JSON key. Treat it as a password.

The JSON contains `client_email` (the service account address) and `private_key`. Keep the `\n` escapes intact when pasting the key into an environment variable.

## 2. Share the Sheet

1. Create or open the product spreadsheet.
2. Keep the product tab named `Products` (or set `GOOGLE_SHEET_TAB` to your tab name).
3. Add the service-account `client_email` as a **Viewer** of the spreadsheet. Sharing the whole spreadsheet is simpler than sharing one tab.
4. Copy the spreadsheet ID from the URL:

   ```text
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
   ```

5. Set `GOOGLE_SHEET_ID=SPREADSHEET_ID`.

### Sheet column contract

Required columns are matched by normalised header names, so capitalisation and spaces are forgiving.

| Column | Required | Notes |
| :--- | :--- | :--- |
| Product Name | Yes | 2–160 characters. Used as the slug basis when `Slug` is absent. |
| Image Filename | Yes | Must match a file in the Drive images folder. Extension is optional at match time. |
| Category | Yes | `Kitchen`, `Electronics`, `Home`, or `Fitness` use curated themes. Any other value uses the editorial fallback theme automatically. |
| Affiliate Link | Yes | Full Amazon storefront URL carrying your associate tag. Shorteners are rejected. |
| Description | Yes | 20–2,400 characters. Original editorial copy; never paste Amazon marketing copy. |
| SEO Title | Yes | 10–90 characters. |
| SEO Description | Yes | 30–200 characters. |
| Keywords | Yes | 1–30 items. Use `|`, `;`, newlines, or commas. |
| Published | Yes | `TRUE`, `YES`, `1`, or `X` publishes the row. Anything else keeps it out of the live catalogue. |
| Last Updated | Yes | An ISO date/time or a date Sheets can parse. Invalid text becomes the current sync time. |
| Brand | No | Displayed as structured data, never as a claim of endorsement. |
| Subcategory | No | Editorial grouping label. |
| Featured | No | `TRUE` pins the product in featured rails and raises sitemap priority. |
| Additional Images | No | List of Drive filenames; missing extras are logged and skipped. |
| Theme Override | No | One of `global`, `kitchen`, `electronics`, `home`, `fitness`, `editorial`. |
| Key Features | No | List of short factual features. |
| Pros | No | Original editorial pros. |
| Cons | No | Original editorial cons. |
| Slug | No | Lowercase hyphenated ASCII. Generated from the product name otherwise. |

Rules the sync engine enforces:

- Every row must pass Zod validation before it can enter the cache.
- The affiliate URL must be an Amazon marketplace URL with a `tag` parameter. In Google mode the tag must match `AMAZON_ASSOCIATE_TAG` exactly.
- Missing images keep the product but mark it `missing`; the storefront uses a themed placeholder.
- Duplicate slugs get a deterministic `-2`, `-3` suffix and a diagnostic.
- A sync that produces zero publishable rows fails and leaves the previous catalogue intact.

## 3. Share the Drive image folder

1. Create a Drive folder named `Images` (or any name).
2. Upload product images with stable filenames. Supported types are JPEG, PNG, WebP, AVIF, and GIF; the proxy limit is 15 MB per file.
3. Share the folder with the service-account `client_email` as **Viewer**.
4. Copy the folder ID from the URL:

   ```text
   https://drive.google.com/drive/folders/FOLDER_ID
   ```

5. Set `GOOGLE_DRIVE_IMAGES_FOLDER_ID=FOLDER_ID`.

The sync indexes the folder once per run and records a file-ID allowlist in settings. `/api/images/[fileId]` serves cached R2 bytes when available and otherwise fetches from Drive, with immutable cache headers.

Do not scrape Amazon listing images. Use original photography, licensed assets, or imagery you are otherwise authorized to use.

## 4. Configure the environment

### Option A — one-line JSON

```env
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"trestify-sync@....iam.gserviceaccount.com",...}
```

### Option B — separate fields

```env
GOOGLE_CLIENT_EMAIL=trestify-sync@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

The one-line JSON is usually easier to paste correctly. `GOOGLE_PRIVATE_KEY` must preserve newline escapes. On Cloudflare use `wrangler secret put` (see `docs/deployment-cloudflare.md`), not a committed `.env` file.

Also set:

```env
GOOGLE_SHEET_ID=...
GOOGLE_SHEET_TAB=Products
GOOGLE_DRIVE_IMAGES_FOLDER_ID=...
AMAZON_ASSOCIATE_TAG=your-tag-20
```

## 5. Test the connection

1. Start the app with `npm run dev`.
2. Sign in at `/admin/login`.
3. Open `/admin/sync`.
4. Run a manual sync.
5. Review the counts and diagnostics:
   - missing image filenames,
   - invalid affiliate URLs,
   - invalid sheet rows,
   - duplicate slugs.
6. Open `/admin/products` and a product page to confirm imagery and links.
7. Set `DEMO_MODE=false` only after the catalogue and images look correct.

If the Sheet read fails, check the tab name, the spreadsheet sharing, and that the service account has the Sheets API enabled. If Drive images fail, confirm the folder ID and that the folder (not just individual files) is shared with the service account.

## 6. Optional GA4 reporting access

The admin can read aggregate GA4 totals without exposing GA4 to visitors without consent.

1. Create a GA4 property and a web data stream.
2. Copy the measurement ID (`G-XXXXXXXXXX`) into `NEXT_PUBLIC_GA_MEASUREMENT_ID` (or save it in `/admin/settings`).
3. Copy the numeric property ID into `GA4_PROPERTY_ID`.
4. In GA4 **Admin → Property access management**, add the service-account email as **Viewer**.
5. The same Google Cloud project must have the **Google Analytics Data API** enabled.

GA4 loads on the public site only after the visitor allows analytics. The first-party click counter works without GA4 and never sends data to Google.

## 7. Secret handling checklist

- Never commit the service-account JSON or private key.
- Never expose `GOOGLE_PRIVATE_KEY`, `ADMIN_SESSION_SECRET`, `ADMIN_PASSWORD_HASH`, or `CRON_SECRET` through `NEXT_PUBLIC_*` variables.
- Rotate the key immediately if it appears in a screenshot, log, or repository.
- Keep the service account scoped to the specific Sheet and Drive folder.
- Use a separate service account for local development if possible.
