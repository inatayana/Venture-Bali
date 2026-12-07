# I18N_STRATEGY.md — BaliWild Language & Translation Strategy

> **Status:** Approved (Phase 0)
> **Owner:** CTO / Product
> **Audience:** All agents and developers touching customer-facing copy, content, SEO or email.
> **This file is the single source of truth for language decisions.** If another doc conflicts, this file wins for i18n.

---

## 1. Locked decisions

| Decision | Value |
|---|---|
| Default language | **English (`en`)** — global travellers |
| Canonical/source language | **English** — all content is authored in EN first |
| Launch translation | **Bahasa Indonesia (`id`)** |
| URL strategy | **EN at root** (`/experiences/...`), **ID at `/id/...`** |
| Deferred locales | `ja`, `zh` (Phase 4, only after the translation model is proven) |
| Translation quality | **AI draft → human review → publish** |
| Legal / waiver | **Human-only translation** — never machine-only |
| Prices | Stored as IDR integers; display currency is separate from language |

Rationale: the primary persona is the global explorer, so English must be the clean, indexable default. Indonesian remains a first-class translation for the domestic market, but it must never override the English source or be faked.

---

## 2. Principles

1. **English is canonical.** Translations are derived artefacts. A translation never overwrites or replaces the English source record.
2. **One dictionary, one entry point.** All UI copy lives in `src/lib/i18n-unified.ts` and is imported through `src/lib/i18n.ts`. No user-facing string is written directly in JSX.
3. **No fake translations.** Never store `{ en: X, id: X }`. Store only the locale that was actually produced. A missing translation falls back to English at read time.
4. **Language is explicit, not guessed.** The site defaults to English. It only switches to Indonesian when the user explicitly chooses it (cookie/localStorage). Browser-language auto-detection is not allowed.
5. **Language and currency are independent.** An English page can display USD; an Indonesian page can display IDR. Do not couple them.
6. **Untranslated content is labelled.** If a block falls back to English on an `/id/...` page, render it with `lang="en"` so screen readers and crawlers see the truth.

---

## 3. Locale model and URL strategy

### Phase 2 target

- `/` and all existing paths = English (unchanged, preserves current SEO equity).
- `/id/...` = Indonesian version of the same page.
- `middleware.ts` rewrites `/id/:path*` to an internal locale segment; it does not redirect the English root.
- Server components read the locale from the route, not from a client context. `<html lang>` is correct in the first byte.
- A visible language switcher links to the equivalent URL in the other locale, preserving the path and query.

### Rules

- Never auto-redirect based on `Accept-Language` or Geo-IP. Geo-IP may only show a dismissible suggestion.
- Every localized page declares its own canonical URL.
- Every localized page declares `hreflang` alternates for `en`, `id`, and `x-default` (English).
- The sitemap emits `<xhtml:link rel="alternate" hreflang="...">` for every localized URL.

---

## 4. UI copy

- Dictionary: `src/lib/i18n-unified.ts` (typed namespaces, EN/ID parity required).
- Public entry point: `src/lib/i18n.ts`.
- Server components: resolve the active locale from the route/cookie and call `t(locale, namespace, key)`.
- Client components: `useLocale()` from `src/components/locale/LocaleProvider.tsx`.
- Adding a key requires both `en` and `id` values in the same commit.
- CI must fail when a user-facing string is added outside the dictionary (Phase 1 guard).

Current known gap: ~619 hardcoded English strings across ~93 public files. Phase 1 extracts the money path first (home → catalogue → PDP → booking → checkout → voucher → waiver → trips → auth → error pages).

---

## 5. Content translation model (Phase 3 — not in Phase 0)

Phase 0 is **zero-DB-migration**. The translation tables below are the approved direction for Phase 3 and must be delivered with a proper Prisma migration.

```
VentureTranslation   (ventureId, locale) unique
  title, hook3Sec, shortDescription, longDescription,
  highlights, inclusions, exclusions, itinerary, essentialInfo,
  faqs, safetyBriefing, meetingPoint
  status: DRAFT | MACHINE | REVIEWED | PUBLISHED
  translatedFrom: 'en'
  updatedAt

VariantTranslation   (variantId, locale) unique
  title, shortDescription, operationNotes, promoCaption

ArticleTranslation   (articleId, locale) unique
  title, metaDesc, content, keywords, tags

CategoryTranslation  (categorySlug, locale) unique
  name, description, metaTitle, metaDesc

LocationTranslation  (locationId, locale) unique
  name, description
```

Read path: `locale → en` fallback. Write path: only the target locale row is written. The English source row is immutable from the translation workflow.

`Venture.languages` currently stores language codes entered by admins. It is **not** a translation field; document it as “languages spoken by the guide/operator” or remove it in Phase 3.

---

## 6. Translation workflow and quality

1. English source is authored/approved first.
2. AI produces a draft (`status = MACHINE`).
3. A human reviewer edits and approves (`status = REVIEWED`).
4. Publishing requires `PUBLISHED`.
5. Legal pages, terms, refund policy and the safety waiver are **human-only**. They must never be published from a machine draft.
6. Reviews are user-generated content: never machine-translate them. Tag the review language and show it as written.

---

## 7. Formatting rules

- `formatPrice(amount, currency, locale)` defaults to **English** and uses `currencyDisplay: 'narrowSymbol'`:
  - EN: `Rp 450,000`
  - ID: `Rp 450.000`
- `formatDate`, `formatLongDate`, `formatDateTime` are the only allowed date formatters. Do not call `toLocaleDateString`/`toLocaleString` directly in pages.
- `og:locale` must match the page language: `en_US` for English, `id_ID` for Indonesian.
- JSON-LD `inLanguage` must match the page language.

---

## 8. SEO requirements

Every indexable localized page must have:

- self-referencing canonical;
- `hreflang` for `en`, `id`, `x-default`;
- correct `<html lang>`;
- correct `og:locale` and JSON-LD `inLanguage`;
- a sitemap entry with `xhtml:link` alternates;
- translated title, meta description and body content (not English fallback) to be eligible for indexing in that locale.

An `/id/...` page that falls back to English for its main content must be `noindex` until a real translation exists.

---

## 9. Phase 0 — executed (English consistency, zero DB migration)

- `formatPrice` defaults to English; narrow symbol; EN/ID unit tests.
- `og:locale` corrected to `en_US` in all English metadata builders.
- `LocaleProvider` no longer auto-switches to Indonesian from the browser; explicit preference only.
- Chat API default language is `en`; agent session fallback is `en` in application code; `ChatWidget` sends the active locale.
- AI article persistence writes only the generated locale (no fake `{ en, id }` duplicates).
- Checkout, voucher and voucher verification use locale-aware date helpers.
- Docs reconciled: `UI_UX_DESIGN_SYSTEM.md`, `UI_UX_AUDIT_2026-11.md`, `BaliWild_PRD_PPS.md` §12.4.

**Explicitly out of scope for Phase 0:** `prisma/schema.prisma`, locale routing, translation tables, bulk copy extraction. `AGENT-04` owns the `v1.2.0` schema migration window (`feature/v1.2-actors`); the `AgentSession.language` column default moves there or to Phase 3.

---

## 10. Roadmap

| Phase | Scope | Gate |
|---|---|---|
| 0 | English consistency, defaults, docs | lint + typecheck + test green |
| 1 | Extract public copy into the dictionary (money path first) | no hardcoded user-facing strings in money path |
| 2 | `/id` routing, SSR locale, hreflang, sitemap alternates | both locales render server-side and are indexable |
| 3 | Translation tables, admin editor, EN backfill, ID for top products | migration reviewed by AGENT-04 |
| 4 | `ja`/`zh`, localized email/WhatsApp, review language tagging | per-locale QA |
| 5 | Measurement (GSC per locale, conversion per language) | monthly review |

---

## 11. Guardrails

- Never commit directly to `main`.
- Phase branches are cut from `origin/staging` unless the CTO says otherwise.
- Do not modify `prisma/schema.prisma` outside an approved migration window.
- Do not add i18n dependencies (e.g. `next-intl`) without owner approval.
- Do not weaken lint/type/test gates to land a translation.
- Do not expose vendor/partner names in any locale (AGENTS §9).

---

## 12. Definition of done for an i18n change

- [ ] `npm run lint`, `npm run typecheck`, `npm test` pass.
- [ ] New copy exists in EN and ID (or is explicitly marked as pending translation).
- [ ] No fake `{ en: X, id: X }` data.
- [ ] Dates and prices use the shared formatters.
- [ ] `og:locale`, `<html lang>` and JSON-LD `inLanguage` match the page.
- [ ] If the page is indexable, canonical + hreflang + sitemap entry exist.
- [ ] Docs updated when the decision or structure changes.
