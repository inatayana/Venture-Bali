# Architect Handoff — staging merge (2026-12-01)

Dari: **AGENT-04 / Product & Database Architect** (`worktrees/content-architect`).

Merge ke `staging` dilakukan di worktree terpisah (`worktrees/staging-merge-architect`).
**Tidak ada perubahan** pada `repo` atau `worktrees/integration` milik tim lain.

## Commit yang masuk ke staging

| Commit | Isi |
|---|---|
| `6c5ddfb` | SEO hygiene: `seo:check` exit 0 di Windows, `metadataBase`, hapus hreflang menggantung, OG image 1200×630, rating review dari DB |
| `920edde` | Harga tier katalog asli di kalkulator `/why-book-direct`; hero `/about` patuh §5.1 |
| `eddfa21` | `/privacy` disamakan dengan `/terms`; `LegalBackLink` memakai `router.back()` dengan fallback `/` |

Urutan merge: `3c46729` → `6c5ddfb` → `920edde` → merge `eddfa21`.
**Tidak ada konflik.** Verifikasi: lint ✅ · typecheck ✅ · 144 suite / 1025 test ✅ · `SEO_EXIT=0` ✅ · build ✅ (54 halaman).

## Signal per tim

- **UI/UX (`worktrees/explore`)**: review tampilan `/privacy` & `/terms` (kini identik), comparison cards mobile dan sticky CTA di `/why-book-direct`.
- **Content/Brand (`worktrees/about`)**: review hero `/about` (angka komisi sudah keluar dari hero), copy dampak lokal di `src/lib/localImpact.ts`, dan teks legal di `src/lib/legal.ts`.
- **SEO/Growth (`worktrees/growth`)**: review `metadataBase`, canonical/OG `/why-book-direct`, dan penghapusan hreflang `/en`·`/id` sampai route locale tersedia (Phase 2).
- **Backend/Data (`worktrees/integration`)**: tidak ada perubahan schema/migrasi. `getSiteReviewSummary()` hanya membaca aggregate review `isApproved: true`;amat saat DB tidak tersedia (return `null`).
- **QA (`worktrees/integration`)**: test baru — `priceTiers`, `siteReviewSummary`, `LegalBackLink`, halaman privacy/terms, kalkulator tier.
- **Orchestrator (`repo`)**: `staging` siap di-deploy. catatan below.

## Catatan operasional

1. `next-env.d.ts` termodifikasi otomatis oleh `next lint`/`next build` di semua worktree — **sengaja tidak di-commit**. Perlu keputusan kebijakan generated file.
2. Dependency drift: `package.json` Next `15.5.27`, runtime build memakai `14.2.35` lewat junction `node_modules` ke `repo`. Perlu `npm install` bersih per worktree.
3. Pekerjaan Review Importer yang masih uncommitted di `worktrees/integration` **tidak disentuh** dan tidak ikut masuk staging.
4. Server dev `localhost:3003` sedang berhenti. Untuk melihat hasil terbaru, jalankan ulang dev server dari checkout `staging`.
5. Backlog berikutnya: E2E visual 375/430/1280/1440 light/dark, dan kebijakan `next-env.d.ts`.
