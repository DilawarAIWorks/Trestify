# AI Automation Roadmap

Trestify ships with a provider abstraction but **no active AI calls**. The default mode requires no paid API and no AI-generated content on the public site.

## Current state

- `src/lib/ai/provider.ts` defines the provider contract and stub adapters.
- AI features are disabled by default.
- Demo catalogue copy is hand-written fixture content.
- There is no automatic publishing path from an AI model to the storefront.

## Design principles

1. **Human approval before publication.** AI output lives in a draft state until the owner verifies claims, links, imagery rights, and disclosure requirements.
2. **No fabricated commerce data.** The AI layer must never invent prices, stock states, ratings, review counts, shipping promises, or Amazon claims.
3. **No scraping.** Models do not fetch or reproduce Amazon listing copy or customer reviews.
4. **Sheet remains the source of truth.** AI can propose row changes, but the owner applies them in Google Sheets or a reviewed staging tab.
5. **Provider-neutral.** Gemini, Claude, or a local model can implement the same interface without changing the storefront or sync engine.
6. **Cost-safe.** Nothing runs on a schedule by default; a request requires an explicit owner action and configured credentials.

## Provider interface

The interface is intentionally small:

```ts
interface ContentProvider {
  id: string;
  label: string;
  enabled(): boolean;
  draftProductCopy(input: ProductDraftInput): Promise<ProductDraftResult>;
  draftGuideOutline(input: GuideDraftInput): Promise<GuideDraftResult>;
}
```

A provider implementation receives only the fields it needs (product name, category, factual feature list, existing editorial notes). It returns structured text plus a model identifier and timestamp. The caller is responsible for validation and human review.

## Planned workflow

```text
Sheet row / product candidate
        │
        ▼
AI draft (optional, explicit action)
        │
        ▼
Structured validation (Zod)
        │
        ▼
Draft queue (admin-only, not public)
        │
        ▼
Human review: claims, links, images, disclosure
        │
        ├─ reject / edit
        └─ approve → owner copies into Sheet or staging tab
                              │
                              ▼
                        Normal sync + live validation
```

## Possible features

- **Draft product descriptions:** turn a factual feature list into editorial copy with a consistent voice.
- **Guide outlines:** propose sections and internal links for a buying guide, always reviewed by a human.
- **Meta description variants:** generate title/description options that the owner can compare.
- **Diagnostics summaries:** summarize sync warnings in plain language without changing catalogue data.
- **Content freshness prompts:** flag products whose `Last Updated` date is old, without auto-editing them.

## Explicit non-goals

- Auto-publishing AI text to the live catalogue.
- Generating fake reviews, ratings, or testimonials.
- Rewriting Amazon listing copy and presenting it as original testing.
- Scraping Amazon pages or bypassing API terms.
- Replacing the compliance checklist with model output.

## Activation checklist

Before enabling any provider in production:

- [ ] Choose a provider and review its data-retention and training terms.
- [ ] Add the API key as a server-only secret; never use `NEXT_PUBLIC_*`.
- [ ] Implement the provider adapter and keep it disabled by default.
- [ ] Add per-request cost limits and a manual owner action.
- [ ] Validate output with Zod and reject commerce fields.
- [ ] Store drafts outside the published catalogue.
- [ ] Require human approval and record who approved each draft.
- [ ] Re-run the affiliate compliance audit after any AI-assisted edit.
- [ ] Update the privacy policy if prompts include personal data.

## Future Sheets staging tab

A low-risk next step is a `Drafts` tab in the same spreadsheet. The AI layer writes proposals there; the owner reviews and moves approved rows into `Products`. The existing sync engine continues to read only `Products`, so an AI failure cannot publish unreviewed content.
