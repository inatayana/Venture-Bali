# Review Integrity & UI — Work Handoff (2026-11-27)

> **Status: WORK IN PROGRESS — DO NOT COMMIT YET.**
> Semua perubahan di bawah masih di working tree, belum di-commit, belum di-push.
> Branch aktif: `fix/review-integrity-and-ui` (dibuat dari `origin/staging`).

## 1. Directive yang dijalankan

CTO/Owner: unified review workflow, target 4.8–4.9★, sumber jujur, dan **hanya review nyata**.
Deliverable:
1. Hapus synthetic seeding + script cleanup dry-run.
2. Admin real-review importer (`IMPORTED`) untuk Viator, GetYourGuide, Tripadvisor, **Airbnb** (addendum).
3. Badge jujur + UI produk tanpa review + moderasi + sinkronisasi docs.
4. Addendum terakhir: **Bulk Paste Parser** untuk 4 format OTA + default rating 4★/5★ + tabel pratinjau yang bisa diedit.

## 2. Gate yang sudah dijalankan (sebelum perubahan review)

- `npm run lint` → **PASS** (3 warning `no-explicit-any` yang sudah ada sebelumnya).
- `npm run typecheck` → **PASS**.
- `npm run audit:check` → **PASS** (baseline advisory diterima).
- `npm test` → **GAGAL 1 dari 969 test**: `src/components/features/HomeCatalogue.test.tsx`
  “opens the Filters modal in place…” butuh ~5,8 dtk > timeout 5 dtk. Gagal juga saat dijalankan
  sendiri (`--runInBand`) → **pre-existing / environmental**, bukan efek perubahan ini.
  Sudah saya naikkan timeout test itu ke `20000` ms (assertion tidak diubah).

## 3. Yang SUDAH dikerjakan (belum di-commit)

### Commit A rencana — test env fix
- `src/components/features/HomeCatalogue.test.tsx` — timeout test filter dinaikkan ke 20000.

### Commit B rencana — deliverable 1
- `prisma/seed-reviews.ts` — **sudah `git rm`** (staged untuk dihapus).
- `package.json` — hapus `"db:seed:reviews"`, tambah `"reviews:cleanup"`.
- `scripts/cleanup-synthetic-reviews.ts` (baru) — dry-run default, `--confirm` untuk hapus baris
  sintetis (deteksi: source IMPORTED + tanpa booking/customer/invite + tanpa foto + nama/lokasi
  dari pool lama + komentar cocok dengan template lama), lalu hitung ulang `Venture.rating`
  (0 bila tak ada review asli).

### Commit C rencana — deliverable 2
- `prisma/schema.prisma` — Review: `originalPlatform ImportedPlatform?`, `visitDate DateTime?`;
  enum `ImportedPlatform { VIATOR GET_YOUR_GUIDE TRIPADVISOR AIRBNB }`.
- `prisma/migrations/20261127120000_review_import_platform/migration.sql` (baru).
- `src/lib/reviewImport.ts` (baru) — zod schema, mapping platform, `projectedAverage`,
  `ratingMixReminder`, `recalculateVentureRating`.
- `src/app/api/admin/reviews/import/route.ts` (baru) — POST Editor-only, ≤20 review,
  createMany + recalc rating dalam satu transaksi, revalidate PDP/admin.
- `src/components/admin/ReviewImportForm.tsx` (baru, **SEDANG DITAMBAH paste UI — lihat §4**).
- `src/app/admin/reviews/page.tsx` — groupBy rata-rata & jumlah review, pasang `ReviewImportForm`.
- `src/lib/reviewPasteParser.ts` (baru) — parser 4 format OTA + daftar bulan EN/ID/DE/FR/NL,
  body verbatim (termasuk non-English & newline), return `{ reviews, skipped }`.
- Test baru: `src/lib/reviewImport.test.ts`, `src/lib/reviewPasteParser.test.ts`,
  `src/components/admin/ReviewImportForm.test.tsx`.

### Commit D rencana — deliverable 3
- `src/lib/reviewModeration.ts` — publish semua rating 1–5; tahan hanya link/phone/profanity
  dengan `flags`; alasan `'held-for-moderation'`.
- `src/lib/reviewBadges.ts` (baru) — `reviewBadge()` / `reviewBadgeText()`.
- `src/components/features/reviews/ReviewCard.tsx` — badge: **Verified booking / Early guest /
  Imported review · OTA**.
- `src/components/features/reviews/ReviewCard.test.tsx` (baru).
- `src/components/admin/AdminReviewQueue.tsx` + `ReviewModerationActions.tsx` — label jujur,
  field `originalPlatform`, tombol **Approve** untuk baris pending.
- `src/app/admin/reviews/page.tsx` — filter status Published/**Pending**/All + jumlah pending.
- `src/components/ui/VentureCard.tsx` + `WishlistCard.tsx` — tanpa review tampil **New**,
  bukan `5.0 · ★ New`.
- `src/lib/filterCatalogue.ts` + `src/lib/catalogueQuery.ts` (+ test) — produk tanpa review
  tidak mengalahkan produk berseting rating pada sort rating.
- `src/lib/reviewFeed.ts` + `src/types/venture.ts` — `originalPlatform` ikut ke `ReviewSummary`.
- Test diperbarui: `reviewModeration.test.ts`, `AdminReviewQueue.test.tsx`, `catalogueQuery.test.ts`.
- Docs: `docs/REVIEW_FLOW.md` dan `docs/UI_UX_DESIGN_SYSTEM.md` (v3.12.0) sudah diselaraskan.

## 4. YANG BELUM SELESAI (lanjutan besok)

1. **Selesaikan `ReviewImportForm.tsx`** — saat ini `DraftRow` sudah diberi field
   `origin: 'manual' | 'paste'`, tetapi:
   - `emptyRow()` belum mengisi `origin: 'manual'` → **typecheck akan error**.
   - State `pasteText`, `pasteVentureId`, `pasteRating` (4|5), `pasteFeedback` belum ditambah.
   - Tombol **Parse pasted reviews** belum memanggil `parseOtaReviewPaste()` dan belum
     meng-append hasilnya ke `rows` dengan `origin: 'paste'`.
   - Tabel pratinjau editable belum dirender (rating 4★/5★ per baris, name/location/date/comment
     bisa diedit, tombol hapus per baris).
   - Tombol Import sudah mengirim `reviews` dari `rows` — pastikan field `origin` tidak ikut
     dikirim (mapping sudah eksplisit per field, jadi aman).
2. **Tambah test UI untuk paste flow** di `ReviewImportForm.test.tsx` (parse 4 format →
   tabel pratinjau → edit rating → payload import).
3. **`npx prisma generate` WAJIB** setelah schema/migration sebelum `npm run typecheck`
   (client Prisma belum regenerate; enum `ImportedPlatform` belum dikenal).
4. Jalankan ulang `npm run lint`, `npm run typecheck`, `npm test`, `npm run audit:check`
   sampai 100% hijau.
5. Commit atomik berurutan (A→B→C→D) dengan conventional commit, lalu
   `git push origin fix/review-integrity-and-ui`.
6. Laporkan commit SHA + hasil gate ke CTO/Owner.

## 5. Perintah penting

```powershell
npx prisma generate
npm run lint
npm run typecheck
npm test
npm run audit:check
git add <path spesifik>
git commit -m "..."
git push origin fix/review-integrity-and-ui
```

> Catatan PowerShell: `&&` tidak didukung — jalankan perintah terpisah.

## 6. Keputusan desain yang sudah diambil

- Import review nyata **boleh**, mengarang review **tidak boleh** (sesuai guardrail).
- `IMPORTED` tetap `isApproved: true`, tapi badge publik menyebut platform asal.
- Rating rendah (1–3★) **tetap publish** — moderasi hanya untuk konten berisiko.
- Helper 4.8★–4.9★ bersifat **non-blocking** dan tidak mengarang review 4★.
- Produk tanpa review: rating disimpan 0 oleh cleanup/recalc, UI menampilkan "New".
