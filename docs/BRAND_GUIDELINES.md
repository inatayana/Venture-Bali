# BaliWild — Brand Guidelines

> **Version:** 1.0.0
> **Status:** MUST FOLLOW for every customer-facing surface.
> **Domain:** `https://baliwild.com`

## 1. Name

| Use | Correct |
|---|---|
| Brand name | **BaliWild** (one word, capital B and W) |
| Never | Bali Wild, Baliwild, BaliGo, Venture Bali |
| Tagline | **Own the wild.** |
| Product/category | Adventure name only — never prefix with the brand |

Official social handles:

| Platform | Handle |
|---|---|
| Instagram | `@baliwildadventures` |
| TikTok | `@baliwildadventures` |
| YouTube | `@BaliWildAdventures` |
| Facebook | **BaliWild Adventures** |

Product titles, meta titles and slugs must never contain “BaliWild” (enforced by
`src/lib/titleValidator.ts`). The brand lives on the site, not in the product.

## 2. Wordmark — `<BaliWildLogo />` (locked single source of truth)

The wordmark is a two-part horizontal lockup: `BALI` (no box) + `WILD` inside a
solid Brand-Yellow (`#FACC15`) badge. It is rendered by the ONE locked component
`src/components/brand/BaliWildLogo.tsx` — never hardcode `BALI`/`WILD` text or an
SVG logo anywhere else. (`BrandWordmark` remains only as a deprecated alias.)

Theme-adaptive colour rules (do not edit):

| Surface | `BALI` text | `WILD` badge bg | `WILD` text |
|---|---|---|---|
| Light mode (`:root`) | `#111827` | `#FACC15` | `#FFFFFF` |
| Dark mode (`.dark`) / `forceDark` | `#FFFFFF` | `#FACC15` | `#0F1115` |

- Props: `size?: "sm" | "md" | "lg"`, `forceDark?: boolean` (use on always-dark
  surfaces such as the global footer), `className?`.
- `WILD` is always dead-centre (`inline-flex items-center justify-center leading-none`)
  with symmetric padding inside the yellow block.
- Use on: header, mobile top bar, mobile drawer, footer, checkout/voucher, and
  every route (`/`, `/experiences`, `/explore`, `/about`, `/blog`, `/why-book-direct`).
- Minimum size 18px; keep clear space equal to the height of “W” around it.
- Do not use the wordmark as a repeating pattern or rotate it.

## 3. Colour

| Token | Value | Use |
|---|---|---|
| `brand-ink` | `#111827` | Primary text, buttons, dark surfaces |
| `brand` | `#FACC15` | Stars, active states, CTA fills, the solid wordmark block |
| White | `#FFFFFF` | Text on ink |
| Neutral greys | Tailwind `neutral-*` | Borders, secondary text, backgrounds |

These are the calibrated values implemented in `src/styles/globals.css` (RGB
channel tokens `--brand: 250 204 21`, `--brand-ink: 17 24 39`). They are the
single source of truth — do not substitute `#FFEE00` or `#000000`.

Accent rules:

- Yellow is a **signal**, not a background for long text. Yellow surfaces always
  carry black text.
- Never hardcode `#FACC15` in a component — use `bg-brand`, `text-brand`,
  `fill-brand`, or the CSS variables in `src/styles/globals.css`.
- The accepted brand is ink + yellow; blue/navy is not part of the palette.

Theme surfaces (locked to `src/styles/globals.css`, v3.7.0):

| Theme | Page | Header | Cards | Text |
|---|---|---|---|---|
| Light | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#111827` |
| Dark | `#0F1115` | `#181B20` | `#181B20` | `#F9FAFB` |

Supporting tokens: Light `--muted: #F7F7F7`, `--muted-foreground: #4B5563`;
Dark `--muted: #22262E`, `--muted-foreground: #9CA3AF`, `--popover: #1F232A`.
Do not revert the dark canvas to `#525252` or the brand yellow to `#FFEE00`.

Brand surfaces (hero, footer, yellow CTA) keep their own contrast and are not
flattened by the theme toggle.

## 4. Typography

- Headings: **Barlow Condensed**, uppercase, tight tracking.
- Body/UI: **Plus Jakarta Sans**.
- Headline pattern: short imperative + one accent word. Example:
  `BOOK THE [ADVENTURE]` / `OWN THE WILD!`
- Do not use emoji in product titles or metadata.

## 5. Voice

**Bold, direct, local expert.** Short sentences. Concrete detail over hype.

Say:
- “Instant confirmation.”
- “Licensed local operators.”
- “80% refund when you cancel at least 24 hours before.”
- “Own the wild.”

Avoid:
- “Best”, “Cheapest”, “Free” (product claims).
- Invented reviews, ratings, reviewer names, locations or urgency.
- Vendor/partner names.
- Generic OTA filler (“book your dream adventure today!”).

### 5.1 Local-impact & price claims (MUST FOLLOW)

Misi kedaulatan ekonomi lokal ada di `docs/BUSINESS_BLUEPRINT.md §1.4`. Aturan klaim:

**Boleh dikatakan:**
- “100% Bali-owned & operated” — **DISETUJUI owner 2026-11-20** (status legal entity dikonfirmasi). Boleh dipakai di badge/hero.
- “No foreign OTA commission — you pay the local operator directly.” — **hanya di konteks edukatif** (`/about`, `/faq`, `llms.txt`).
- “Your booking supports Balinese guides, drivers and nature conservation.”
- “Direct price: Rp200.000 (coret Rp250.000)” — angka harus sesuai `listPriceIdr` / `priceIdr` di katalog.

**Dilarang:**
- “Zero foreign vendors” — pembayaran & infrastruktur tetap memakai vendor; yang benar adalah **tanpa komisi OTA asing**.
- “No middleman at all” — BaliWild sendiri adalah operator yang mengambil **margin operasional** (bukan komisi). Jangan menyangkal margin ini.
- Sebutkan angka komisi OTA sebagai “perkiraan” — datafirst-hand owner: **GYG 30%, Klook 30%, Viator 25%, Airbnb 20%**.
- Klaim umur seragam “6–65”. Aturan: Kids 5–11 didampingi dewasa; Youth 12–15 mandiri di lapangan tapi **tidak boleh booking atas nama sendiri**; Adult 16–75 boleh booking. `minAge` per produk ada di `src/data/catalogue.ts`.
- Kata “Cheapest” / “Best price” / “Free” — pakai “direct price”, “transparent pricing”, “no OTA commission”.
- Menjadikan klaim komisi sebagai **badge/hero** (mis. "NO FOREIGN OTA COMMISSION") — owner menilai terlalu vulgar dan membuat kompetitor jadi pusat perhatian (keputusan 2026-11-20). Hero memakai payung identitas: `100% BALI-OWNED & OPERATED · BUILT FOR BALI`. Tone spesifik per produk tetap di halaman kategori (`CATEGORY_REGISTRY.description`).

## 6. Email addresses

| Address | Purpose | Public? |
|---|---|---|
| `hello@baliwild.com` | General enquiries, header/footer, social bio, Google Maps | Yes |
| `booking@baliwild.com` | Transactional sender: confirmations, e-vouchers, invoices, payment receipts | No — system only |
| `support@baliwild.com` | Complaints, reschedule, refund, on-trip emergency; `Reply-To` on transactional mail | Yes, for existing guests |
| `partners@baliwild.com` | Tour agents, drivers, activity suppliers, OTA partnerships | Yes, in the partner link |
| `b2b@baliwild.com` | Alias for the same partnership inbox | Optional |

Rules:
- `EMAIL_FROM` must use `booking@baliwild.com`; replies go to `support@`.
- Never put `booking@` on a public page — it is a send-only mailbox.
- Never use a personal Gmail address on the site or in email templates.

## 7. Imagery

- Real Bali landscapes, rivers, jungle, guides and guests in action.
- Cinematic crops, dark enough on the copy side for white text.
- Hero uses `/images/hero-bali.jpg` with a left-to-right scrim; the search card
  is intentionally translucent glass so the image remains the hero.
- Never put text directly on a busy photo without the scrim.

## 8. Where the brand must appear

| Surface | File(s) |
|---|---|
| Metadata, PWA, OG | `src/app/layout.tsx`, `src/app/manifest.ts` |
| Header / footer | `src/app/page.tsx`, `src/components/layout/SiteFooter.tsx` |
| Wordmark | `src/components/layout/BrandWordmark.tsx` |
| Hero | `src/components/features/HomeHero.tsx`, `src/components/search/HeroSearch.tsx` |
| Blog | `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx` |
| Admin | `src/components/admin/AdminSidebar.tsx`, login pages |
| Email / chat | `src/lib/notifications.ts`, `src/components/chat/ChatWidget.tsx` |
| SEO / schema | `src/lib/seo.ts`, `src/lib/brand.ts` |
| Icons | `public/icons/*` |

## 9. Domain migration checklist

- [ ] `NEXT_PUBLIC_APP_URL=https://baliwild.com` in production; rebuild.
- [ ] No legacy domain owned — **no 301 needed**. If an old host is acquired
      later, add a 301 to the matching `baliwild.com` path.
- [ ] Re-submit `/sitemap.xml`; check canonical tags on home, PDP and blog.
- [ ] Update `EMAIL_FROM`, WhatsApp templates, Google Business Profile and
      external booking links.
- [ ] Update the `Tenant` row (migration `20261106130000_rebrand_baliwild`).
