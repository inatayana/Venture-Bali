# BaliWild — UI/UX Design System & Flow

> **Version:** 3.10.0
> **Status:** MUST FOLLOW. Single source of truth untuk semua UI/UX decisions.
> **Reference:** Master blueprint (VENTURE_PRD_MASTER.md §6, §O), user flow Fase 1–10, Klook-style PDP pattern
> **Changelog v3.0.0:** PDP direfactor ke pola Klook — Inline Package Options Configurator (desktop), full-height bottom sheet konfigurasi (mobile), Sticky Anchor Nav Bar, dependent transfer + combo add-ons, real-time multi-pax pricing.
> **Changelog v3.1.0:** Font Pairing System — Barlow Condensed (heading) + Plus Jakarta Sans (body), design token warna `ink`/`jungle`/`sand`, utility `.heading-caps`.
> **Changelog v3.2.0:** Checkout dua langkah — **Plan your trip** (guests, date, time, pickup, promo, add-ons) lalu **Guest details & pay** (recap + Edit, lead traveller, terms/waiver) dengan total sticky dan CTA berjenjang.
> **Changelog v3.3.0:** Review system — kartu ulasan dengan nama/lokasi tamu, bintang `brand`, feed berpaginasi (8 per halaman) dengan pencarian/urutan di database, serta review request pasca-trip berisi link + QR code.
> **Changelog v3.4.0:** Hero editorial sinematik — scrim kiri, kata kunci typewriter tanpa kotak, panel search glassmorphism, dan whitespace desktop yang lebih lega.
> **Changelog v3.4.1:** Foto hero Bali terpasang (`next/image`, LCP priority, 1920px), plus overlay mobile agar headline tetap terbaca di atas kolase.
> **Changelog v3.5.0:** Rebrand penuh ke **BaliWild** (`baliwild.com`) — wordmark BALI + WILD, tagline **Own the wild.**, ikon PWA hitam/kuning, panel search hero 15% opacity + blur 5px, dan seluruh metadata, email, admin, serta dokumen memakai brand baru.
> **Changelog v3.5.1:** Section "More adventures to explore" menjadi horizontal snap-slider di mobile (kartu 78%, peek kartu berikutnya, scrollbar disembunyikan) sementara desktop tetap grid.
> **Changelog v3.5.2:** Daftar kategori di footer menjadi grid 2 kolom seimbang (9 kategori + All adventures), dengan hover aksen brand.
> **Changelog v3.5.3:** Email brand — `hello@` di header/footer, `support@` dan `partners@` di footer, transaksional dari `booking@` dengan Reply-To `support@`.
> **Changelog v3.6.0:** Refund/cancel/reschedule mandiri di `/my/bookings`, admin `/admin/refunds` (Midtrans/manual), privacy policy + cookie consent, dan security headers/rate limiting.
> **Changelog v3.6.1:** Phase A global pricing — 9 display currencies (IDR base, USD, EUR, AUD, SGD, CNY, INR, KRW, JPY), Geo-IP default, language EN/ID switcher, real booking ticker and intent pills.
> **Changelog v3.6.2:** Theme toggle (light/dark, persisted in localStorage) with sun/moon icons; dark surface overrides for the public app; language/currency/theme grouped in the global header.
> **Changelog v3.6.3:** Tablet/small-desktop search becomes a horizontal glass pill; hero intent pills, real booking ticker and responsive typewriter polish.
> **Changelog v3.6.4:** Theme-aware wordmark — light: BALI black / WILD white; dark: BALI white / WILD black.
> **Changelog v3.6.5:** Theme surfaces — light page `#FAFAFA` with white header/cards; dark page/header `#1F1F1F` with `#2A2A2A` cards.
> **Changelog v3.6.6:** Dark surfaces tuned — page `#212121`, header/cards/inputs `#191919`.
> **Changelog v3.6.7:** Horizontal search pill now covers tablets and mid-sized desktops (768–1279px); vertical search card starts at 1280px.
> **Changelog v3.6.8:** Search stays horizontal on desktop too; the vertical glass card is retired so the hero remains full-width and cinematic.
> **Changelog v3.6.9:** Dark-theme contrast pass — calendar selected day yellow/black, clearer disabled/today states, time-slot selection, stepper borders, inputs and date-picker container separation.
> **Changelog v3.6.10:** Hero left column — inline micro-trust strip (rating/instant confirmation/licensed operators) and five quick intent pills (Best Sellers, Water, Trekking, Combos, Tubing).
> **Changelog v3.6.11:** Hero video-ready — poster remains LCP, `hero.mp4` loads on desktop after idle (reduced-motion/save-data aware), mobile stays poster-only.
> **Changelog v3.7.0:** Quick Wins polish pass — hero reduced to 4 layers (badge, H1+subtitle, search, three documented promises) with mobile H1 28–32px and height ≤540px; mobile header consolidates language/currency/theme into one 44px settings sheet; mobile cards compress to ≤390px with one badge and a 6-card + Load More list; all text ≥12px and informative `neutral-400` replaced with `neutral-600`; PDP header keeps only back/breadcrumb/share-wishlist with a single price CTA source; cookie bar is thin, suppresses under `[role="dialog"]`, and publishes `--cookie-consent-height` so fixed CTAs never sit underneath it.
> **Changelog v3.7.1:** Review flow activated — invite is sent the moment ops marks a trip COMPLETED (scoped 180-day token), QR appears in the ops success panel and customer bookings, verified 4–5★ clean reviews publish instantly, lower ratings stay in the moderation queue with an email alert, and one D+3 reminder is sent by the fallback cron.
> **Changelog v3.7.2:** Real-review collection — `Review.source` labels verified bookings vs founding guests vs imported reviews, guest photos (max 3, compressed WebP, 4:3) render in review cards and the admin queue, comments cap at 500 characters, and the admin gets per-product coverage (target 10), source/status/product filters, bulk approve/delete and photo removal.
> **Changelog v3.8.0:** Founding-guest invites — `/admin/reviews/invites` creates up to 10 single-use links/QR per product, signed `ri1` tokens can be regenerated from the invite id, guests submit without an account, and every founding-guest review is labelled **Founding guest** and waits for moderation. Invite coverage is tracked alongside published reviews.
> **Changelog v3.9.0:** Product Manager — `/admin/ventures/new` and `/admin/ventures/[id]/edit` create/edit core product fields, validate titles/categories/slugs, manage a hero plus up to 8 gallery photos with drag & drop upload, browse, reorder, delete and “Set hero”, and redirect to the package editor after creation. `POST /api/experiences` is now admin-only.
> **Changelog v3.9.1 (2026-11-19):** Koreksi tema dark — halaman `#525252`, header/card/input `#191919` (`globals.css`). Entrada v3.6.6 (`#212121`) sudah tidak berlaku. Homepage: 3 section (2 carousel 6-kolom + grid), header desktop tanpa tagline, sticky header hilang saat scroll aktif & muncul saat scroll berhenti.
> **Changelog v3.10.0 (2026-11-20):** Filter katalog `/explore` tersimpan di URL (`category`, `sort`, `transferIncluded`, `selfDrive`, `bestSeller`) dengan `replaceState`, sehingga tautan bisa dibagikan, tahan reload, dan pulih lewat Back/Forward. Strip filter + Sort kini juga tampil di desktop `/explore`; homepage tetap tidak menulis URL. Placeholder SVG diberi prolog XML agar lolos deteksi image optimizer.
> **Changelog v3.12.0 (2026-12-05):** Katalog `/experiences` — cover SVG demo diganti foto lapangan nyata berformat 4:3 tanpa teks tertanam; strip kategori memakai ikon garis monokrom dan banner kategori memakai `CATEGORY_REGISTRY.description`; kartu produk jadi 4:3 dengan satu baris meta, rating hanya bila `reviewCount > 0`, harga satu baris, dan maksimal dua micro-chip; satu tombol `Filters` dengan chip aktif yang bisa dilepas (termasuk `difficulty` yang kini membaca kolom `difficulty` produk, bukan rating); satu entri search per viewport (pill header mengarah ke `/experiences`); top bar mobile sticky dengan wordmark solid; empty state menyarankan kategori populer. Tema light/dark memakai palette terkalibrasi #FACC15 / #111827 / #0F1115.

> **Changelog v3.11.0 (2026-11-22):** Jalur cepat ke booking — (1) kalender PDP menampilkan **harga terendah per tanggal** dari `computeQuote` (sold-out tetap dicoret), (2) filter tamu ditambah free cancellation, instant confirmation, durasi, harga maksimum, dan rating minimum — semuanya tersimpan di URL dengan chip aktif yang bisa dilepas satu per satu, (3) aksi **Cek tanggal** di kartu katalog membuka pratinjau ketersediaan + harga tanpa meninggikan grid, (4) **bandingkan paket** berdampingan (maks. 3) di PDP dengan harga/durasi/transfer/inklusi dari helper yang sama dengan kartu. Tema default kini **light** (dark tetap opt-in), menghilangkan flash light→dark setelah hidrasi.

## 1. Design Principles

### Mobile-First (WAJIB)
- Semua komponen dirancang untuk **mobile dulu**, lalu desktop.
- Pola **Bottom Sheet** untuk pemilihan tanggal, jumlah traveler, dan edit pesanan — zero page reload.
- **Sticky Bar** di bagian bawah layar selalu terlihat (CTA "Show dates" / "Confirm & Pay").
- Touch target minimum **44×44px** untuk semua tombol interaktif.

### Multi-Currency & Language Toggle
- **Language Switcher**: EN/ID toggle di header. **English adalah bahasa default dan bahasa kanonik**; Bahasa Indonesia disajikan di `/id/...` (Phase 2). Cakupan terjemahan masih bertahap — lihat `docs/I18N_STRATEGY.md`.
- **Currency Switcher**: IDR sebagai basis, pilihan AUD, CNY, EUR, GBP, INR, JPY, KRW, MYR, SGD, USD.
- **Estimasi Konversi**: Tampilkan nilai konversi estimasi di samping nominal IDR (mis. "Rp 550.000 ≈ US$34").

### Visual Language
- Tipografi bersih, kontras tinggi untuk teks, spacing lega.
- Badge status di pojok kiri atas kartu produk.
- Wishlist icon (hati) di pojok kanan atas.

### Tipografi (Font Pairing System)
Dua font self-hosted via `next/font/google` (zero render-blocking, mendukung KPI Lighthouse >90):
- **Heading & CTA**: `Barlow Condensed` — weight 600 (SemiBold) & 700 (Bold). Untuk judul banner, nama paket, tombol aksi utama, dan angka harga. Token Tailwind: `font-heading`.
- **Body & UI**: `Plus Jakarta Sans` — weight 400 (Regular), 500 (Medium), 600 (SemiBold). Untuk deskripsi, form, navigasi, teks rinci. Token Tailwind: `font-sans` (default).

Hirarki ukuran mobile:
| Elemen | Font | Ukuran |
|--------|------|--------|
| Judul paket | Barlow Condensed Bold (700) | 22–28px |
| Label / Tag | Barlow Condensed SemiBold (600), ALL-CAPS + `tracking-wider` | 12–14px |
| Deskripsi & detail | Plus Jakarta Sans Regular (400) | 14–16px |

Aturan penerapan:
- Heading kategori/paket gunakan utility `.heading-caps` (ALL-CAPS + letter-spacing 0.05em) agar terlihat premium.
- Angka harga gunakan `tabular-nums` agar tidak bergeser saat pax berubah.
- **Warna brand = satu variabel CSS**: `src/styles/globals.css` → `--brand` (`250 204 21` = #FACC15) dan `--brand-ink` (`17 24 39` = #111827), identik di light/dark. Tailwind memetakannya ke utility `brand` / `brand-ink`; mengubah satu baris itu mengganti seluruh UI (tombol, chip aktif, badge, wordmark, garis header, ring fokus). Nilai ditulis sebagai kanal RGB agar `bg-brand/30` tetap bekerja. Token lain: `ink` `#1A1A1A`, `jungle` `#1E3A2B`, `sand` `#E5DFD5`. Palette terkalibrasi ini adalah source of truth — jangan pakai #FFEE00 / #000000 / #525252.
- **Aturan kontras kuning–hitam** (v1.4.0): `brand` hanya boleh dipakai sebagai **latar dengan teks hitam** atau **teks di atas hitam**. Jangan pernah memakai `brand` sebagai warna teks di atas putih (kontras ±1.1:1).
  - Aksen: wordmark (BALI di-highlight), garis 2px bawah header sticky, chip kategori aktif (`bg-brand-ink text-brand`), badge paket/promo, pill kategori, kode promo.
  - CTA utama: `bg-brand-ink text-brand` (`Button` variant primary, "Show dates", "Create package").
  - Status fungsional tetap semantik: hijau = included/instant, merah = error/hapus; `brand` bukan pengganti warna status.
  - Area admin masih memakai aksen biru; belum termasuk rebrand ini.

### Trust & Conversion Signals
- **Payment badges**: logo VISA, Mastercard, GoPay, QRIS visible di bawah harga.
- **SSL indicator**: "🔒 Secure checkout powered by Midtrans" di sticky CTA.
- **Instant Confirmation**: "✓ Instant Confirmation" visible di card DAN PDP.
- **Social proof real-time**: "X orang melihat ini sekarang" atau "X booking dalam 24 jam terakhir".
- **Price anchoring**: strikethrough harga asli jika ada diskon (mis. "~~Rp 800.000~~ Rp 550.000").

---

## 2. User Flow (Fase 1–10)

| Fase | Langkah | Komponen UI Utama | Responsivitas |
|------|---------|-------------------|---------------|
| 1 | Discovery | Card Grid, Filter Bar, Currency Switcher | Mobile: 1-2 kolom; Desktop: 3-4 kolom |
| 2 | Detailing | Photo Grid, Overview, Sticky Floating CTA | Mobile: fixed bottom bar; Desktop: sidebar |
| 3 | Select Date & Time | Calendar Picker, Time Cards | Full-screen Bottom Sheet on mobile |
| 4 | Select Travelers | Stepper (- / +) Dewasa/Anak-anak | Full-screen Bottom Sheet on mobile |
| 5 | Total Price | Summary Card, Quick-Edit Triggers | Micro-interaction modal & live calculation |
| 6 | Review & Edit | Summary Card, Quick-Edit Triggers | Modal popup edit (no page reload) |
| 7 | Payment Selection | Radio Payment Methods, Card Forms | Auto-tabbing input, responsive |
| 8 | Payment Details | Accordion/Radio Payment, Card Forms | Auto-format card number, exp date |
| 9 | Confirmation | Success Screen, Booking ID | Animasi sukses (centang hijau) |
| 10 | E-Voucher | PDF/QR E-Voucher, Email Trigger | Wallet integration, print/save PDF |

---

## 3. Product Card (Listing Page)

### Urutan Visual (OTA Standard)
1. **Foto** (4:3 atau 1:1 rasio) — optimized image loading, skeleton placeholder.
2. **Badge** (pojok kiri atas): Best Seller, Trending, Instant Confirmation.
3. **Wishlist** (pojok kanan atas): ikon hati.
4. **Judul aktivitas** (Title Case, SEO optimized, 45–60 char).
5. **Rating** (★ + angka + jumlah review).
6. **Lokasi** (ikon pin).
7. **Durasi** (ikon jam).
8. **Harga** "From Rp XXX.XXX / guest" + estimasi USD + strikethrough jika diskon.
9. **Transfer badge**: "Hotel Pickup Available" atau "Self Drive".
10. **Urgency**: "🔥 X booking dalam 24 jam terakhir".

### Responsivitas
- **Mobile (<768px)**: 1 kolom, kartu dipadatkan — gambar 160px, padding 16px, judul maksimal 2 baris, satu badge bisnis (Best Seller/Instant Booking) dan tanpa chip trust di kartu. Target tinggi **≤390px**.
- **Tablet**: 2 kolom.
- **Desktop**: 3 kolom grid.
- **Daftar mobile**: 6 kartu pertama + tombol **Load more adventures (n)**; desktop selalu menampilkan seluruh katalog.

### Touch target
- Semua tombol/link minimal **44×44px** di mobile, termasuk link footer (tinggi baris 44px) dan tautan legal di cookie bar.

### Skeleton Loading
```
┌──────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │ ← image skeleton
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓      │ ← title skeleton
│ ▓▓▓▓▓▓▓▓▓▓          │ ← rating skeleton
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓    │ ← price skeleton
└──────────────────────┘
```

### Empty State (No Results)
```
┌──────────────────────┐
│     🔍               │
│ No adventures found  │
│ Try another filter   │
│ [Reset Filters]      │
└──────────────────────┘
```

### Error State
```
┌──────────────────────┐
│     ⚠️               │
│ Something went wrong │
│ [Retry]              │
└──────────────────────┘
```

---

## 4. Product Details Page (PDP) — KLOOK-STYLE ARCHITECTURE (v3.0.0)

### Arsitektur 6 Section

| Section | Isi | Anchor ID |
|---------|-----|-----------|
| 1 | Hero Gallery & Quick Overview (Title, Rating, Wishlist/Share) | — |
| 2 | Sticky "Package Options" Widget (Core Booking Engine) | `#package-options` |
| 3 | Floating Anchor Nav Bar (jump scroll) | — |
| 4 | Detailed Activity Information & Visual Gallery (Itinerary, Food, Equipment) | `#what-to-expect` |
| 5 | Customer Reviews & Media Proof (ratings breakdown, foto/video review) | `#reviews` |
| 6 | Location / Meeting Point Map & Related Adventures | `#location` |

### Sticky Header & Breadcrumb Bar
- **Home hero (v3.7.0)**: exactly four layers — (1) badge “Bali's #1 Outdoor & Adventure OTA”, (2) H1 + subtitle (mobile H1 `clamp(1.75rem,7.5vw,2.25rem)`, leading 1.06), (3) search, (4) three documented promises: Instant confirmation, Free reschedule ≥24h, 80% refund ≥24h. Intent pills sit under the search as quick filters. No ticker and no duplicate trust bar. Mobile hero ≤540px; desktop ≤660px. Poster/video behaviour unchanged (`HeroVideo`).
- **Search pill** desktop: hover memunculkan border aksen + shadow glow; mobile tetap pil ringkas yang membuka bottom sheet.
- **Global switchers (v3.6.2)**: desktop menampilkan **EN/ID**, currency selector (IDR, USD, EUR, AUD, SGD, CNY, INR, KRW, JPY), dan **theme sun/moon**. Di mobile (<768px) ketiganya berada dalam satu tombol settings 44×44px di header (bottom sheet “Preferences”), sehingga header hanya berisi wordmark + satu trigger. Semua preferensi disimpan di localStorage; kunjungan pertama memakai `x-vercel-ip-country` (Geo-IP) lalu bahasa browser, fallback IDR/EN. Dark mode membalik permukaan putih → hitam dan teks hitam → putih (surface brand seperti hero/footer/tombol kuning tetap kontras), tanpa reload.
- **Search widget per breakpoint (v3.6.8)**: <768px = pil ringkas + bottom sheet; **≥768px = satu horizontal glass pill** (Where / When / Guests + bulatan Search kuning) yang membuka sheet. Kartu search vertikal tidak lagi ditampilkan sehingga hero tetap lebar dan sinematik di desktop.
- **Approximate pricing**: IDR tetap mata uang charge; kartu, paket, total booking sheet dan checkout menampilkan `≈ USD/EUR/...` dari rate harian (`/api/fx/rates`, fallback statis). Tidak ada angka yang dikirim ke Midtrans selain IDR.
- **Hero intent pills (v3.7.0)**: lima pill cepat di bawah search — Best Sellers (`?sort=popular`), Water Adventures, Mountain Trekking, Adrenaline Combos, River Tubing. Ticker booking dihapus dari hero agar hierarki tetap empat lapisan; bukti booking nyata tetap tersedia lewat rating/review di kartu dan PDP bila ada.
- **Home**: brand header menempel di atas (`sticky top-0`, backdrop blur) saat halaman di-scroll, dengan tinggi ringkas agar grid produk tetap terlihat.
- **PDP (v3.7.0)**: bar sticky hanya berisi tombol kembali, breadcrumb `Home › Kategori › Nama produk`, dan aksi **wishlist + share**. Harga dan switcher global **tidak** lagi di header; satu-satunya sumber harga/CTA adalah kartu booking kanan (desktop) dan sticky bottom bar (mobile). Harga tetap reachable lewat `Show dates` di kedua surface tersebut.
- **Cookie consent (v3.7.0)**: bar tipis melayang di bawah. Tidak pernah menutupi CTA karena tinggi bar dipublikasikan sebagai `--cookie-consent-height` dan sticky PDP CTA memakai offset tersebut. Bar otomatis disembunyikan saat ada `[role="dialog"]` (search sheet, booking sheet, lightbox, review modal).
- **Section nav mengambang**: pill `Packages · What to expect · Reviews · Location` diposisikan **di tengah kolom konten kanan** (bukan full-width), `sticky top-64px`, dengan scrim gradien putih agar teks di bawahnya memudar. Pill **tidak tampil saat halaman dibuka**; muncul (fade + slide 8px) ketika section `#packages` mencapai header, dan memudar perlahan saat scroll kembali ke atas (`opacity/visibility` transition 300ms, `h-0` supaya tidak menyisakan ruang).
- **Kategori = dropdown**: crumb kategori (`CategoryQuickMenu`) membuka 9 mega kategori beserta emoji; tiap item menuju `/?category=<slug>` (mis. `/?category=tubing`). `VentureExplorer` membaca query itu setelah hydration (homepage tetap statis) dan langsung menandai chip kategori terkait. Tutup dengan klik luar atau Escape.
- Booking card kolom kiri (desktop) memakai `top: 76px` agar tidak tertutup bar; anchor section memakai `scroll-padding-top` 4.5rem.

### Hero Gallery
- **Desktop**: mosaic asimetris (1 foto besar + 3 tile) seperti sebelumnya.
- **Mobile**: slider swipe (`scroll-snap`) satu foto 4:3 penuh dengan badge `1 / 4` dan dot indicator; baris thumbnail kecil di bawah hero **tidak** ditampilkan agar header konten berikutnya naik.
- **Lightbox**: foto besar + tombol panah + counter `n of m`; strip thumbnail di bagian bawah dihapus (mode "all photos" tetap tersedia lewat tombol grid).


### Section 2: Klook-style "Package Options" Widget ⚡ CORE BOOKING ENGINE

**Desktop & mobile**: paket dipilih dari kartu paket di PDP (lihat "Package selector" di bawah). Tombol **Show dates** pada kartu / sticky CTA membuka satu **bottom sheet checkout dua langkah** (di desktop tampil sebagai panel tengah, di mobile full-height). Sheet memakai `ExperienceBookingWidget`.

**Two-step checkout (v3.2.0):**

- **Step 1 of 2 — Plan your trip** (`step = 'plan'`): guests, date (quick Today/Tomorrow + kalender), departure time, pickup/meeting point, promo code, dan add-ons. Ringkasan harga + total menempel di bawah dengan CTA **Continue**.
- **Step 2 of 2 — Guest details & pay** (`step = 'details'`): recap perjalanan ringkas (tanggal · jam, guests, pickup/meeting point, add-on, kupon) dengan tombol **Edit** yang kembali ke Step 1 tanpa menghapus data tamu; lalu lead traveller (nama, email, negara, WhatsApp) dan persetujuan terms + waiver. CTA **Continue to payment** memanggil alur pembayaran yang sudah ada.
- **Validasi dipisah**: Step 1 hanya memeriksa tanggal, slot, pickup/alamat/kelas kendaraan; Step 2 hanya memeriksa kontak dan persetujuan. Pesan bantuan di bawah CTA menampilkan kekurangan pertama pada langkah aktif.
- **Progress**: dua batang tipis `Plan` → `Guest details`; langkah aktif memakai warna `brand`, langkah selesai `brand-ink`.
- **Zone Outer (custom quote)**: tidak bisa dibayar online. Step 1 menampilkan catatan bahwa area luar butuh quote manual dan CTA **Continue** tetap nonaktif sampai tamu memilih area lain.
- Data tamu tidak hilang saat bolak-balik langkah, dan berpindah paket mereset checkout ke Step 1.

**Package selector — two-tier interaksi (v3.1.0, Airbnb Services style):**

- **Tier 1 — Package card** (`VariantCatalogCard`): foto persegi di kiri, judul + badge, deskripsi maksimal 2 baris, chip durasi / transport / jumlah fasilitas, lalu baris harga `From … / guest` + minimum spend + tombol `Select` dan `Show dates`. Hover elevation halus; klik card membuka detail.
- **Tier 2 — Detail modal** (`VariantDetailModal`): backdrop gelap + `backdrop-blur`; di desktop split 2 kolom (foto kiri, deskripsi lengkap + include/exclude + harga kanan) dengan CTA "Show dates" menempel di bawah; di mobile satu kolom scrollable agar thumb-friendly. Tutup lewat tombol X, klik backdrop, atau Escape (focus trap + body scroll lock).
- **Promo**: paket dengan promo price menampilkan badge "Promo" / "Promo price applied"; kupon `TRYBALI2026` hanya ditampilkan pada paket harga list karena promo dan kupon tidak stacking (BOOKING_ARCHITECTURE §5). Foto paket yang kosong memakai foto utama produk.
- **Pickup di kartu**: baris kecil di bawah harga, mis. `Ubud · Pickup included` atau `South Bali · +Rp 224.000/guest`; self drive menampilkan `Meeting point · Make your own way`. Modal detail memakai baris yang sama di dalam blok harga.
- **Admin**: paket (variant) bisa dibuat/diubah/dihapus dari `/admin/ventures/[id]` — judul, deskripsi, mode, locked pickup zone, durasi, badge, minimum spend, sort order, dan price tier. Paket yang sudah punya booking tidak bisa dihapus.

### Section 4: Detailed Activity Information (What To Expect)
- **Hook di bawah galeri**: memakai `hook3Sec` (bukan `shortDescription`), dibatasi **200 karakter** (`clampText`, potong di batas kata). `shortDescription` tetap dipakai untuk kartu & meta SEO — tidak lagi diduplikasi di PDP.
- **Full description**: kolom `longDescription` (teks panjang ±500–700 karakter, tone: about → what to expect → what you get → what we expect from you). Ditampilkan collapsed **225 karakter** + tombol **Read more / Read less** (accordion in-place, tanpa layout shift). Komponen `CollapsibleText`.
- **Highlights**: section tersendiri **tepat di atas "Safety & requirements"**, minimal **5 poin**, tiap poin dibatasi **90 karakter** (`HIGHLIGHT_MAX`) agar maksimal dua baris di mobile; grid 1 kolom (mobile) / 2 kolom (desktop).
- **Itinerary timeline**: bulatan bernomor 1..n dengan latar warna aksen `brand` dan angka `brand-ink`, dihubungkan garis vertikal 3px. Tiap langkah menampilkan waktu, judul (maks **45 karakter**, dipotong di batas kata) dan deskripsi singkat (maks **110 karakter**) — helper `itineraryStepDisplay` di `src/lib/itineraryDisplay.ts`.
- What's Included/Excluded 2 kolom + Things to Know (accordion) + FAQ.

### Section 5: Reviews & Media Proof
- Ratings breakdown (bar per bintang) + summary badge + review cards (mobile carousel / desktop grid) + foto/video dari reviewer.
- **Rating diturunkan dari review nyata**: bila ada review `isApproved`, `rating` = rata-rata (1 desimal) dan `reviewCount` = jumlahnya; rating editorial seed hanya dipakai saat belum ada review.
- **Review card (v3.3.0)**: avatar inisial bulat, nama tampilan, lokasi tamu (mis. "Woodbridge Township, NJ"), badge **Verified trip**, tanggal relatif ("Today", "3 days ago", "2 months ago"), lima bintang **`brand` (#FFEE00)** dan komentar yang di-clamp 3 baris + **Read more / Show less**.
- **Nama & lokasi tamu**: form review menyediakan input **Your name** dan **Where are you from?** yang sudah terisi dari data booking; nilai ini disimpan di `Review.guestName` / `Review.guestLocation` (nullable) sehingga tamu bisa memilih nama/lokasi yang tampil tanpa mengubah data customer. Bila kosong, PDP memakai nama depan customer dan negaranya.
- **Performa daftar review**: PDP hanya mengirim **8 review terbaru**. Modal memuat halaman berikutnya dari `GET /api/ventures/[id]/reviews?page=&limit=8&q=&sort=` (hanya review approved), dengan pencarian dan urutan dijalankan di database serta tombol **Show more reviews (x of y)**. Histogram memakai agregat seluruh review, bukan hanya halaman yang sudah dimuat.
- **Alur review pasca-trip (v3.7.1)**:
  1. **Trigger utama**: saat ops menekan **Redeem** dan booking berubah `COMPLETED`, `sendReviewRequest` langsung dipanggil. Panel sukses menampilkan QR untuk dipindai tamu di lokasi.
  2. **Fallback cron** `/api/cron/review-requests` mengirim ulang ke booking `COMPLETED` yang belum pernah di-invite, lalu mengirim **satu reminder D+3** bila belum ada review.
  3. **Token review** memakai payload `rl1` berisi `cid + bid + scp=review`, berlaku **180 hari**, dan hanya membuka booking tersebut (tidak membuka `/my/bookings`).
  4. QR dirender oleh `GET /api/reviews/qr?bookingId=…&token=…` sebagai SVG; tampil di email, panel ops, dan `/my/bookings`.
  5. Tamu membuka `/review/[bookingId]?token=…` (tanpa akun), mengisi nama, lokasi, rating 1–5 dan komentar 20–1000 karakter.
  6. **Auto-publish**: review dari booking `COMPLETED` dengan rating **4–5**, komentar bersih (tanpa link/email/nomor/kata kasar) dan **tanpa foto** langsung `isApproved = true`. Rating 1–3, terindikasi spam, atau review dengan foto masuk `/admin/reviews` dan memicu email ke `support@` (foto adalah UGC dan selalu dimoderasi manusia).
  7. Review yang tampil di PDP selalu punya badge **Verified trip**; tidak ada review karangan.
  8. Booking `CONFIRMED`, `CANCELLED` dan `NO_SHOW` **tidak bisa** direview, dan tanggal trip harus sudah lewat.
  9. **Foto tamu (v3.7.2)**: maksimal 3 foto, dikompres di browser ke WebP (maks 1600px, 5 MB), disimpan di bucket publik Supabase `SUPABASE_REVIEW_BUCKET`, dan hanya tampil setelah review approved.
 10. **Label sumber (v3.7.2)**: `VERIFIED_BOOKING` → “Verified trip”, `FOUNDING_GUEST` → “Founding guest”, `IMPORTED` → “Imported review”. Hanya booking nyata yang boleh memakai badge Verified trip.
 11. **Batas visual**: komentar maksimal **500 karakter**; kartu menampilkan 3 baris + “Read more”; foto memakai rasio 4:3 dan grid maksimal 3 kolom.
- **Empty state**: bila `reviewCount = 0`, jangan tampilkan angka rating maupun histogram — tampilkan kartu "No verified reviews yet" (ikon bintang abu-abu + ajakan review setelah trip). Baris rating di header berubah menjadi chip "New · no reviews yet".

### Section 6: Location & Related Adventures
- **Harga & badge di kartu (v1.8.0)**: harga tampil `From Rp ... / guest` + **perkiraan USD** (`≈ $34 / person`, rate fallback 16.000), diikuti dua badge: **Instant Confirmation** (hijau) dan **Free reschedule ≥24h** (aksen).
- **Skeleton loading**: rute `/` dan PDP punya `loading.tsx` dengan shimmer (hero, tile kategori, kartu produk, galeri) agar navigasi terasa instan.
- Map widget + address + "Open in Google Maps" + pickup info note + 3-4 related cards.
- **Related (v1.6.0)**: `getRelated` mengambil maksimal 3 produk dari kategori yang sama; karena tiap kategori masih 1 produk, sisanya diisi produk rating tertinggi lain agar section tidak kosong. Section `#related` ("More") ikut masuk anchor nav.
- **Related mobile slider (v3.5.1)**: di bawah 640px tiga kartu related menjadi baris **horizontal snap-scroll** (`flex`, `overflow-x-auto`, `snap-x snap-mandatory`, gap 16px). Kartu memakai lebar **78%** container sehingga kartu berikutnya mengintip, `scroll-snap-align: start`, scrollbar disembunyikan, dan `next/image` memakai `sizes` 80vw agar gambar tidak mengunduh ukuran desktop. Dari `sm` ke atas kembali ke grid 2/3 kolom.
- **Footer categories (v3.5.2)**: 9 mega kategori + tautan **All adventures** disusun dalam **grid 2 kolom** (`gap 12px 16px`) di semua viewport, dengan emoji berlebar tetap, teks rata kiri, dan hover **`brand` (#FFEE00)**. Tautan ke-10 mengisi sel terakhir agar grid terlihat seimbang.
- **Social proof (v1.6.0)**: kartu produk dan header PDP menampilkan chip `N booked this month` — jumlah **pax** dari booking `PAID` bulan berjalan (`getMonthlyGuestCounts`), hanya tampil bila > 0.
- **Cron review request (v3.7.1)**: `/api/cron/review-requests` (02:00 UTC = 10:00 WITA) adalah fallback, bukan trigger utama. Cron hanya memproses booking `COMPLETED` + `PAID`, mengirim invite yang belum pernah terkirim, lalu satu reminder D+3; semuanya idempoten lewat `NotificationLog`.

> **Aturan konversi lama (v2.0.0) tetap berlaku**: trust badges, skeleton/empty/error states, touch target 44×44px, social proof, price anchoring.

---

## 5. Bottom Sheet Components (Booking Flow)

### Single Bottom Sheet — Two-Step Checkout
SATU bottom sheet dengan dua langkah di dalamnya (bukan sheet terpisah):

```
┌─────────────────────────────────┐
│  ▬▬▬▬▬▬▬▬  ▬▬▬▬▬▬▬▬              │ ← Plan / Guest details
│  Plan your trip      Step 1 of 2│
│                                 │
│  1 · Guests         [- 2 +]     │
│  2 · Date           [calendar]  │
│  3 · Departure time [08:00 ...] │
│  4 · Pickup / meeting point     │
│  Promo code · Add-ons           │
│                                 │
│  Total: Rp 1.100.000            │
│  [           Continue          ]│
└─────────────────────────────────┘
               ↓ Continue
┌─────────────────────────────────┐
│  Guest details & pay Step 2 of 2│
│  Your trip: Sat, 8 Nov · 08:00  │
│  2 guests · Ubud     [Edit]     │
│                                 │
│  Lead traveller                 │
│  [Name] [Email] [Country]       │
│  [WhatsApp]                     │
│  ☑ booking terms                │
│  ☑ safety waiver                │
│                                 │
│  Total: Rp 1.100.000            │
│  [Back] [Continue to payment]   │
└─────────────────────────────────┘
```

### UX Interactions
- **Swipe down**: drag sheet ke bawah untuk close.
- **Backdrop tap**: tap di luar sheet = close.
- **Step indicator**: dua batang `Plan` → `Guest details`; langkah aktif memakai warna `brand`.
- **Back / Edit**: kembali ke Step 1 tanpa menghapus data tamu.
- **Live price update**: total harga berubah real-time saat guests/date/pickup/add-on berubah.

### My bookings — self-service changes (v3.6.0)
- Untuk booking `PAID` + `CONFIRMED` dan ≥24 jam sebelum trip, kartu booking menampilkan **Change date** dan **Cancel booking**.
- Cancel membuka dialog berisi refund 80%, fee 20%, alasan opsional; konfirmasi membuat refund `PENDING` dan membatalkan voucher.
- Change date memuat slot tersedia untuk tanggal baru (kapasitas, blackout, cut-off) dan menyimpan audit `BookingChange`.
- Di bawah 24 jam, tombol diganti catatan “Changes and cancellation close 24 hours before the activity.”
- Refund diproses admin di `/admin/refunds` (Midtrans atau manual); status tampil di kartu tamu.

### Cookie consent & privacy
- Banner hitam/kuning di bawah viewport sampai tamu memilih **Essential only** atau **Accept all**.
- Analytics (`track`) tidak mengirim event sebelum consent `all`; halaman `/privacy` menjelaskan data, processor, retensi, dan hak tamu.

### Date Picker
- Kalender interaktif (bulan × tanggal).
- Tanggal yang tersedia ditebalkan.
- Tanggal unavailable dicoret/abu-abu.

### Time Slot Cards
- Pilihan jam (08:00, 09:00, 10:00, dst.).
- Indikator sisa kuota (contoh: "8 spots available").
- Harga per orang per slot.

### Traveler Stepper
- Dewasa: stepper (- / +).
- Anak-anak: stepper (- / +).
- Batas: minPax dan maxPax dari data produk.

---

## 6. Listing, Search & Filter

### Search Bar
- **Hero search (v1.7.0)**: destinasi, tanggal, dan jumlah tamu menyatu di dalam hero.
  - Desktop: kartu kaca horizontal (Where / When / Guests + tombol Search) dengan popover destinasi (Nearby & popular hubs + Suggested adventures) dan popover kalender.
  - Mobile: pil ringkas yang membuka **bottom sheet** berisi destinasi, kalender, dan stepper tamu + CTA "Search adventures".
  - State dibagi lewat `SearchProvider`; parameter `?q=&date=&pax=` ditulis ke URL saat submit dan dibaca kembali saat load.
- Tidak ada lagi blok pencarian terpisah di bawah hero.

### URL Filter State (v3.8.0)
- Filter katalog yang bisa dibagikan, mengikuti pola OTA (Booking/Klook):
  `?category=<slug>&sort=<nilai>&transferIncluded=1&selfDrive=1&bestSeller=1`
  digabung dengan `?q=&date=&pax=` milik `SearchProvider`.
- `/explore` menulis setiap perubahan filter ke URL dengan `history.replaceState`
  (bukan `router.replace`): tidak ada server round-trip dan tidak ada entri
  history baru per toggle. Reload, share, dan Back/Forward memulihkan state.
- Homepage sengaja **tidak** menulis URL; `?category=` di sana hanya deep link
  masuk dari breadcrumb PDP/footer/menu.
- Nilai default dihapus dari URL agar tautan tetap pendek; slug kategori selalu
  yang kanonik (`atv`, `water-sports`, …), bukan label UI.
- Aturan parse/serialise murni ada di `src/lib/exploreFiltersUrl.ts` dan
  diuji tanpa DOM; provider hanya menjembatani ke React state.

### Filter Chips (Horizontal Scrollable)
```
[All] [ATV] [Rafting] [Tubing] [Cycling] [Trekking] [Water Sports] [Snorkeling] [Extreme] [Combo]
```
- Selected tile: warna ink dengan teks aksen. Unselected: putih + outline.
- Scroll horizontal pada mobile, satu baris pada desktop. Heading "Browse by category" dihapus agar viewport bersih.

### Sort Options
- Sort **menyatu di tile "All"**: label kecil di bawah "All" menunjukkan urutan aktif (mis. "Recommended"). Klik membuka menu berisi **All categories** (jika ada kategori aktif) + 5 opsi urutan; opsi aktif bertanda centang.
- Tidak ada dropdown sort terpisah di header katalog.

### Filter Panel (Bottom Sheet)
- **Transfer**: Self Drive / Private Transfer
- **Duration**: 1–2h, Half Day, Full Day
- **Difficulty**: Easy, Moderate, Challenging
- **Suitable For**: Kids, Couple, Family, Solo, Group
- **Instant Confirmation**: Yes

---

## 7. Payment Flow

### Metode Pembayaran
- Kartu Kredit/Debit: VISA, Mastercard.
- E-Wallet: GoPay, OVO, DANA.
- QRIS (QR Code).
- Bank Transfer: BCA, Mandiri, BNI, BRI.
- Apple Pay (jika tersedia).

### Form Validasi
- Auto-format card number (4 digit per grup): `4242 4242 4242 4242`
- Auto-format exp date (MM/YY): `12/28`
- CVV 3 digit.
- Billing address (ringkas).
- Logo SSL + 3D Secure indicator.

### Trust Indicators
```
🔒 Secure checkout powered by Midtrans
✓ 3D Secure Verified
✓ VISA / Mastercard / GoPay / QRIS
```

---

## 8. Confirmation & E-Voucher

### Success Screen
- Animasi centang hijau.
- Booking ID (contoh: VB20260901ABC).
- Detail: aktivitas, tanggal/jam, lokasi meeting point.
- Tombol: "Download PDF", "Add to Apple/Google Wallet".

### E-Voucher Content
- QR Code unik untuk check-in di lokasi.
- Detail: nama aktivitas, tanggal, jam, jumlah pax, nama peserta.
- Instruksi kedatangan (meeting point, yang perlu dibawa).
- Nomor WhatsApp support (24/7).

### Email Notification
- Otomatis kirim email konfirmasi + PDF E-Voucher ke customer.
- Email vendor/fulfillment partner (opsional).

---

## 9. Accessibility Standards

| Aspek | Standar |
|-------|---------|
| **Touch Target** | Minimum 44×44px untuk semua tombol interaktif |
| **Color Contrast** | WCAG AA (4.5:1 untuk teks, 3:1 untuk grafis) |
| **Font Size** | Minimum 14px untuk body text, 16px untuk input |
| **Keyboard Navigation** | Semua elemen bisa diakses via Tab/Enter |
| **Screen Reader** | Alt text untuk gambar, label untuk form |
| **Loading State** | Skeleton loading untuk image & konten (bukan spinner) |
| **Error State** | Pesan error jelas + tombol Retry |
| **Empty State** | "No adventures found" + tombol Reset Filters |

---

## 10. Pemetaan ke Komponen Code

| Section UI | Source Data | Komponen Code |
|------------|-------------|---------------|
| Card Grid | `mockExperiences` / API | `src/components/ui/VentureCard.tsx` |
| PDP Hero | `VentureItem` | `src/app/experiences/[id]/[slug]/ExperienceDetailClient.tsx` |
| Sticky CTA | Harga + CTA | `src/components/features/ExperienceBookingWidget.tsx` |
| Bottom Sheet (2-step checkout) | Slot times + pax + guest details | `src/components/ui/BottomSheet.tsx` |
| Calendar | Slot times | `src/components/ui/Calendar.tsx` (baru) |
| Time Slots | SlotTime data | `src/components/ui/TimeSlotCard.tsx` (baru) |
| Traveler Stepper | paxCount | `src/components/ui/Stepper.tsx` (baru) |
| Price Summary | calculateFinalPrice | `src/components/booking/PriceSummary.tsx` (baru) |
| Payment Form | Midtrans Snap | `src/components/booking/PaymentForm.tsx` (baru) |
| E-Voucher | Booking + QR | `src/components/booking/EVoucher.tsx` (baru) |
| Currency Switcher | fx rates | `src/components/ui/CurrencySwitcher.tsx` (baru) |
| Language Toggle | i18n | `src/components/ui/LanguageToggle.tsx` (baru) |
| Search Bar | filter params | `src/components/ui/SearchBar.tsx` (baru) |
| Filter Chips | categories | `src/components/ui/FilterChips.tsx` (baru) |
| Skeleton Loader | — | `src/components/ui/Skeleton.tsx` (baru) |

---

## 11. Referensi

- `docs/BOOKING_ARCHITECTURE.md` — pricing & zone rules
- `docs/PRODUCT_TITLE_CONSTITUTION.md` — title & SEO rules
- `docs/SEO_TAXONOMY.md` — categories & filters
- `docs/REFUND_POLICY.md` — cancellation rules
- `docs/NO_SHOW_POLICY.md` — no-show rules
- `src/lib/i18n.ts` — public entry point
- `src/lib/i18n-unified.ts` — EN/ID dictionary (single source of truth)
- `src/lib/fx.ts` — multi-currency rates
