# BaliWild — Hybrid SEO Authoring (Foundation)

> **Version:** 1.0.0 (Fase 0 — foundation)
> **Status:** Data model + shared validator + status workflow implemented.
> **Scope:** manual create + AI-assisted create, one data contract, one validator.
> **Guardrails:** `AGENTS.md` §9 — 9 mega categories, Product Title Constitution,
> no invented reviews/urgency, no vendor/OTA commission, IDR pricing, no brand in titles/slugs.

## 1. Why hybrid

`/admin/seo` today is read-only AI output (audit, keywords, backlinks, indexing stub)
and `/admin/content` is AI-generate only. Neither supports **manual authoring**,
**editing**, or an **AI draft → human review** round-trip. The hybrid model fixes that:
AI is an *assist step*, the human owns the final draft, and both paths write the same
`Article` row through the same validator.

## 2. Data contract (Fase 0)

### Article (extended, additive)
`primaryKeyword`, `excerpt`, `ogImage`, `canonicalUrl`, `readingTime`,
`status (ArticleStatus?)`, `scheduledFor`, `sourceUrls Json[]`, `sectionOutline Json[]`,
`faq Json[]`, `seoScore`, `lastReviewedAt`, `authorRef`, `lang`.
Legacy rows keep working: `status = null` derives from `publishedAt` / `scheduledFor`.

### ArticleVenture (join)
Many-to-many between an article and the products it mentions (replaces the single `ventureId`).

### Keyword
`term (unique)`, `intent`, `difficulty`, `volumeSource`, `targetArticleId?`, `status`.
Persists AI keyword research and maps it to a target article.

### ContentBrief
`primaryKeyword`, `category`, `destination`, `intent`, `audience`, `angle`, `cta`,
`suggestedLinks Json[]`, `wordCount`, `createdBy`, `articleId?`.
Drives both the manual and AI-assisted wizards.

## 3. Shared validator

`src/lib/seoValidate.ts` — one pure function `validateSeoContent(input)` used by the
manual wizard, the AI wizard and the audit. Checks: title constitution, title length,
meta length (120–155), slug, category guard, keyword-in-first-25, word count (≥300),
no emoji, no brand name, excerpt length, source-URL validity. Returns a 0–100 score
plus field-level critical/warning/info messages.

## 4. Status workflow

`src/lib/articleStatus.ts` — `DRAFT → IN_REVIEW → PUBLISHED`, plus `SCHEDULED` and
`ARCHIVED`. EDITOR may draft and request review; PUBLISH/ARCHIVE require ADMIN.
`effectiveStatus()` derives legacy rows from `publishedAt` / `scheduledFor`.

## 5. Roadmap

| Phase | Deliverable | DoD |
|---|---|---|
| 0 (done) | Data model + validator + status workflow + docs | lint/typecheck/test green; migration additive; owner runs migrate+seed+smoke |
| 1 (done) | Manual create + full editor + live validation + SERP preview | create/edit/publish without AI |
| 2 (done) | AI-assisted wizard (brief→outline→draft→SEO→preview) | AI draft lands as DRAFT, never auto-publish |
| 3 (done) | Technical SEO (hreflang id/en, per-article OG, FAQ/HowTo schema, accurate lastmod, IndexNow) | Rich Results Test passes |
| 4 (done) | Measurement (GSC/GA4 import, decay score, refresh queue, orphan/cannibalization) | SENSE→VERIFY loop runs |

### Fase 4 — measurement & content health (shipped)
- `SearchMetric` (GSC/GA4 rows, unique by url+date+source) + `ContentHealth` (decay, refresh, links, status).
- `POST /api/admin/growth/import` — validated JSON import (EDITOR, rate-limited), upsert per row; no estimation.
- Pure libs: `contentDecay.ts` (playbook §3.1 formula + intervals), `refreshQueue.ts`, `contentAudit.ts`
  (orphans + cannibalization), `searchMetrics.ts` (totals/CTR/position/top pages).
- `getGrowthOverview()` + `/admin/growth` now shows search summary, refresh queue, orphans, cannibalization,
  and an import panel. GSC/GA4 stay `unknown` until real rows are imported (never guessed).

### Fase 3 — technical SEO (shipped)
- Per-article OG/Twitter image (`Article.ogImage`) + canonical override (`Article.canonicalUrl`).
- `BlogPosting` JSON-LD now carries `image`, `inLanguage` (from `Article.lang`), `dateModified`
  (from `updatedAt`), and a `FAQPage` node when `Article.faq` is present.
- hreflang `en`/`id` emitted only for genuinely bilingual articles (both `en` and `id` present);
  single-language URLs stay self-referential (no fake alternates).
- Sitemap blog `lastmod` now uses `updatedAt` (last edit), not `publishedAt`.
- `src/lib/indexNow.ts` + the `PATCH /api/admin/articles/[id]` publish path push the live URL to
  IndexNow (Bing/Yandex/Seznam/Naver) when `INDEXNOW_KEY` is set; honest `not_configured` otherwise.
  Google relies on the sitemap + crawling (no IndexNow). Env: `INDEXNOW_KEY`, `INDEXNOW_KEY_LOCATION`.

### Fase 2 — AI-assisted authoring (shipped)
- `src/lib/aiArticle.ts` — `generateArticleOutline()` + `generateArticleDraft()`; Gemini-only, no DB writes,
  sanitises emoji/brand, rejects empty/short output.
- `POST /api/admin/ai/article` — `action: outline | draft`, EDITOR-guarded, rate-limited (20/h), 422 on rejection.
- UI: Content Studio → **AI** tab = `AiArticleWizard` (Brief → Outline → Draft → SEO & save).
  The draft is handed to `ArticleEditor` (prefilled, live validator + SERP preview) and **saved as DRAFT** —
  nothing auto-publishes. The previous single-shot `AiContentWizard` is retained but no longer wired.

### Fase 1 — manual authoring (shipped)
- `POST /api/admin/articles` (create) + `GET` (list) and `GET/PATCH/DELETE /api/admin/articles/[id]`.
- Create/edit run the shared `validateSeoContent`; critical errors block (422), warnings allowed.
- Status transitions are role-gated via `canTransition` (EDITOR draft/review, ADMIN publish/archive/schedule).
- UI: `/admin/content` → **Content Studio** with Manual | AI tabs. Manual tab = list + 4-step wizard
  (Brief → Content → SEO fields → Preview & save) with a live SEO score and Google/social preview.
- The AI tab keeps the existing `AiContentWizard` unchanged.

## 6. Migration & release (RUNBOOK §3 answers)

- **Existing rows:** unaffected — all new Article columns are nullable or defaulted;
  `publishedAt` remains the legacy published signal.
- **Seed on empty DB:** unaffected (seed does not create articles; new columns default).
- **Schema match:** `prisma validate` passes; run `prisma generate` with node stopped,
  then `prisma migrate deploy` (backup first — local DB is production per RUNBOOK §1).
- **NOT NULL without default:** none added.