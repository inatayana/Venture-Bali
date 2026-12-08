# V1.2.0 Master Expansion Blueprint — Post-V1 Launch Roadmap

> **Version:** 1.1.0
> **Status:** LOCKED — Owner & CTO Official Decisions (2026-12-06)
> **Audience:** All AI agents and human developers working on BaliWild
> **Authority:** This document is the single source of truth for V1.2.0 expansion pillars. If any other doc conflicts with the locked decisions here, this document wins for V1.2.0 scope.
> **Prerequisite:** V1.0 must be live on `main` before any pillar implementation begins.

---

## 1. Locked Architectural & Business Invariants (Non-Negotiable)

These invariants are binding for all V1.2.0 work. Violating any of these requires explicit written owner approval and a corresponding update to this document.

### 1.1 Canonical URL Architecture

| Route | Purpose | Notes |
|---|---|---|
| `/experiences` | Product listing hub | All bookable products across Adventures & future Experiences/Hospitality pillars |
| `/experiences/[id]/[slug]` | Product Detail Page (PDP) | Canonical product URL; primary conversion surface |
| `/activities/[category]` | Category hubs | One per each of the 9 adventure mega categories |
| `/adventures` | Editorial adventures index | Non-bookable editorial guides |
| `/adventures/[slug]` | Editorial adventure guide | Long-form content, internal links to PDPs |
| `/blog` | Shoppable Editorial + Live Field Notes | Blog index with live field note feed (Pillar B) |
| `/blog/[slug]` | Blog article | Shoppable editorial guide with embedded products |
| `/itineraries` | Trip planner (v1.2+) | Multi-day itinerary planner; deferred to v1.2+ |
| `/go/[code]` | Ambassador short link (Pillar C) | Redirects with 30-day attribution cookie |
| `/trips/[bookingCode]/waiver` | Trip-scoped waiver alias (Pillar A) | Alias redirecting to canonical `/waiver/[bookingId]` |
| `/admin/ambassadors` | Ambassador analytics (Pillar C) | Zero-commission, attribution-only dashboard |
| `/admin/field-notes` | Field note approval queue (Pillar B) | 1-tap Approve/Skip UI |

**Rules:**
- Product titles, meta titles, and slugs MUST NEVER contain "BaliWild" brand name (per `docs/PRODUCT_TITLE_CONSTITUTION.md`).
- All bookable product URLs use `/experiences/[id]/[slug]` — never `/adventures/[slug]` for bookable products.
- `/itineraries` is a v1.2+ feature; do not create stub routes before Sprint 1 ships.

### 1.2 Strict Vendor Masking (`docs/OPERATION_CONTRACT.md`)

- All experiences, waivers, AI concierge replies, field notes, and customer-facing content represent exclusively **BaliWild / PT Natayana Bali Tours**.
- **Zero subcontractor exposure** on: PDP, product cards, booking flow, checkout, email/WhatsApp confirmations, SEO metadata, structured data, field notes, blog content, and AI-generated copy.
- Vendor fields (`vendorId`, vendor name, contact, logo) live only in internal admin tables and internal API payloads. Never in public-facing view models.
- AI content agents (Gemini prompts for field note captions, blog content, concierge replies) MUST be instructed to exclude vendor names, partnership structure, and subcontractor references.
- Field dispatch captions (Pillar B) and ambassador social share kits (Pillar C) MUST pass vendor-masking review before publishing.

### 1.3 Zero-Commission Business Model (`docs/TEAM_WORKING_AGREEMENT.md §4.11` & `docs/BUSINESS_BLUEPRINT.md §1.4`)

- **Strictly NO referral fees, affiliate commissions, or payouts.** This is a core business invariant, not a technical limitation.
- Profit model = operational margin (buy at wholesale, sell at retail, keep the spread).
- Pillar C (Ambassador Program) is **attribution & analytics only** — zero payout, zero commission tracking for financial purposes.
- The `Ambassador` and `AmbassadorClick` models track traffic and conversion for internal recognition and analytics. They do NOT compute or store commission amounts.
- Any future proposal to add commission/payout functionality requires: (a) explicit owner decision, (b) update to `TEAM_WORKING_AGREEMENT.md §4.11`, (c) update to `BUSINESS_BLUEPRINT.md`, (d) legal review.

### 1.4 Worktree & Branch Hygiene

- **Worktree paths:** Flat absolute paths only: `D:\_Project\venture-bali\worktrees\<branch-short-name>`.
- **Pre-launch branches:** Cut from `origin/staging`.
- **Post-launch feature branches:** Cut from updated `main` (after V1.0 is live).
- **Never** commit directly to `main` or `staging`.
- **Never** touch `D:\_Project\venture-bali\worktrees\integration` for V1.2.0 work — that worktree is reserved for V1.0 pre-launch integration.
- **Never** modify `prisma/schema.prisma` before V1.0 is live on `main`.

### 1.5 Lean Mobile-First & WhatsApp-First Architecture

- **100% mobile-first web/PWA + WhatsApp Cloud API.** No separate native iOS/Android apps, no separate driver GPS apps, no biometric e-KYC, and no self-service vendor extranets.
- These are excluded because they conflict with **Strict Vendor Masking** (`OPERATION_CONTRACT.md`) and our lean infrastructure principles — a single web surface under BaliWild branding reduces attack surface, eliminates app store friction, and keeps vendor identities masked.
- WhatsApp is the primary field-ops channel; web/PWA is the primary guest & admin surface. No parallel native app tracks.

---

## 2. Phase Gate & Release Sequence (Strict Workflow)

### Gate 0 — V1.0 Production Launch (`origin/staging` → `main`)

**Status:** IN PROGRESS — must complete before any V1.2.0 sprint begins.

**Remaining pre-launch PRs to merge (zero DB migration):**

| PR Branch | Scope |
|---|---|
| `fix/review-integrity-and-ui` | Review system integrity fixes + UI corrections |
| `feat/admin-hybrid-content` | Admin hybrid content management |
| `feat/blog-shoppable-ux` | Blog shoppable UX improvements |
| `feat/ai-concierge-upgrade` | AI concierge enhancements |

**Gate 0 checklist:**
- [ ] All four pre-launch PRs merged to `staging`
- [ ] `npx prisma migrate deploy` for additive `isAvailable` field (if not already applied)
- [ ] `npm run lint` — zero errors
- [ ] `npm run typecheck` — zero errors
- [ ] `npm test` — all tests pass
- [ ] `npm run smoke` — passes against running app
- [ ] `origin/staging` merged to `main`
- [ ] V1.0 deployed to production (`baliwild.com` live)
- [ ] `docs/RUNBOOK_DEPLOY.md` post-deploy verification complete

**⛔ HARD BLOCK:** No new Prisma schema migrations (`BookingParticipant`, `FieldNote`, `Ambassador`) are permitted before Gate 0 is complete and V1.0 is live on `main`.

---

### Sprint 1 (V1.2.0-alpha, Q2 2027) — Pillar A: Native Mobile Multi-Pax Digital Waiver & `/ops` QR Check-In

**Goal:** Every participant in a booking has a legally binding, mobile-first digital waiver with age-appropriate enforcement, guardian co-signature for minors, and real-time status on the ops board.

#### 1A.1 — Data Model (Additive Prisma Migration)

Add `BookingParticipant` model (additive, backward-compatible):

```prisma
model BookingParticipant {
  id                    String   @id @default(cuid())
  bookingId             String
  booking               Booking  @relation(fields: [bookingId], references: [id], onDelete: Cascade)

  // Identity
  fullName              String
  age                   Int
  isMinor               Boolean  @default(false)   // age < 18
  requiresGuardian      Boolean  @default(false)   // age < 18

  // Waiver
  waiverSignedAt        DateTime?
  waiverSignature       String?  // base64 SVG or typed
  waiverSignatureMethod String?  // 'drawn' | 'typed'
  waiverHealthDeclaration Json?  // health/pregnancy/alcohol declarations
  waiverIpAddress       String?
  waiverUserAgent       String?

  // Guardian (for minors)
  guardianName          String?
  guardianSignature     String?
  guardianSignedAt      DateTime?

  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  @@index([bookingId])
}
```

Add computed `waiverStatus` to `Booking` (or computed in application layer):
- `PENDING` — no participants have signed
- `PARTIAL` — some but not all participants have signed
- `SIGNED` — all participants (and guardians for minors) have signed

**Migration rules:**
- Additive only — no dropping or renaming existing columns.
- Existing `Booking` waiver fields (`waiverDigitalSignature`, `waiverHealthDeclaration`, etc.) remain for backward compatibility with staging test bookings.
- Backfill script: for existing bookings with `paxCount > 0`, create a single `BookingParticipant` from the lead `Customer` data.

#### 1A.2 — Age Rules (Per-Product with Default 6–65)

- **Default range:** `6–65` years (applies when `Venture.minAge` / `Venture.maxAge` are null).
- **Per-product override:** `Venture.minAge` (existing field) and `Venture.maxAge` (new field, nullable) override the default.
- **Minor rule:** `age < 18` → `isMinor = true`, `requiresGuardian = true` → mandatory parent/guardian co-signature.
- **Infant rule:** `age < 6` → not allowed unless `Venture.minAge` explicitly permits (existing `infantEnabled` on `Variant` still applies for pricing).
- **Senior rule:** `age > 65` → allowed only if `Venture.maxAge` is null or ≥ actual age.

#### 1A.3 — Waiver Signing Flow (Extend Existing Components)

**Reuse:**
- `src/components/waiver/SignaturePad.tsx` — canvas DPR-aware, touch + pointer
- `src/components/features/WaiverSigning.tsx` — 6-step flow (extend to multi-participant)
- `src/lib/legal.ts` — `WAIVER_SECTIONS`, `WAIVER_VERSION`

**Changes:**
1. `WaiverSigning.tsx` → after lead guest signs, show "Add Participant" flow:
   - Enter name + age
   - If age < 18 → guardian name + guardian signature required
   - Each participant signs individually (same SignaturePad component)
2. API `POST /api/booking/[id]/waiver` → accept `participants[]` array instead of single signature
3. Zod schema: validate each participant has name, age, signature (and guardian fields if minor)
4. Persist to `BookingParticipant` rows in a transaction
5. Update `Booking.waiverStatus` computed field

#### 1A.4 — Legal Compliance (`src/lib/legal.ts`)

- Add section: **PT Natayana Bali Tours** as the operating entity
- Add section: **UU ITE (UU 11/2008)** electronic signature validity
- Add section: **Assumption of Risk & Liability Release** under Indonesian law
- Add section: **Health/Pregnancy/Alcohol Contraindication Declaration**
- **Strict vendor masking:** no mention of subcontractors, partners, or third-party operators
- Bump `WAIVER_VERSION` to `2026-12-06` (or date of implementation)

#### 1A.5 — Ops QR Check-In Badge (`/admin/operations`)

- Add `waiverStatus` badge to each booking card in `/admin/operations`:
  - `PENDING WAIVER` — yellow badge
  - `PARTIAL WAIVER` — orange badge
  - `WAIVER SIGNED` — green badge
- Update `OperationActions.tsx` to show badge alongside check-in button
- QR check-in flow at `/voucher/verify/[code]` remains unchanged — the badge is on the ops board, not the voucher

#### 1A.6 — Route Alias

- Create `/trips/[bookingCode]/waiver` as an alias that resolves `bookingCode` → `bookingId` and redirects to `/waiver/[bookingId]`
- Alternatively, update `WaiverSigning.tsx` to accept both `bookingId` and `bookingCode` params

#### 1A.7 — Testing

- Multi-participant signing (2 adults, 1 minor with guardian)
- Age boundary: exactly 6, exactly 65, exactly 18
- Per-product `minAge`/`maxAge` override
- Ops badge: PENDING → PARTIAL → SIGNED transitions
- Vendor masking: scan all legal copy for subcontractor names
- Mobile viewport: 390px, touch signature

---

### Sprint 2 (V1.2.0-beta, Q2 2027) — Pillar B: WhatsApp-to-Web "Live Field Dispatch"

**Goal:** Field guides/drivers send photos + captions via WhatsApp; backend processes, polishes, and queues for admin approval; approved content appears on PDPs, blog, and product cards as fresh activity signals.

#### 2B.1 — Data Model (Additive Prisma Migration)

```prisma
model FieldNote {
  id            String   @id @default(cuid())
  ventureId     String
  venture       Venture  @relation(fields: [ventureId], references: [id], onDelete: Cascade)

  // Content
  imageUrls     String[] // Supabase Storage URLs (WebP, EXIF-stripped)
  captionRaw    String   // Original WhatsApp caption
  captionEn     String?  // Gemini-polished English
  captionId     String?  // Gemini-polished Indonesian

  // Status
  status        FieldNoteStatus @default(DRAFT)

  // Attribution
  submittedBy   String   // WhatsApp phone number (hashed)
  reviewedBy    String?  // Admin user ID
  publishedAt   DateTime?
  slotDate      String?  // Activity date (YYYY-MM-DD)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([ventureId, status])
  @@index([slotDate])
}

enum FieldNoteStatus {
  DRAFT
  PUBLISHED
  REJECTED
}
```

#### 2B.2 — WhatsApp Dispatch Pipeline (`src/lib/fieldDispatch.ts`)

**Flow:**
1. Incoming WhatsApp message → existing webhook `POST /api/webhooks/whatsapp` (HMAC verified)
2. Parse message for hashtag router: `#tubing`, `#atv`, `#silver`, `#tour` → resolve to `ventureId`
3. Download media via WhatsApp Cloud API media URL (env-gated: if `WHATSAPP_ACCESS_TOKEN` not set, use mock/stub for local testing)
4. Process images: `src/lib/imageNormalize.ts` → EXIF/GPS strip, resize ≤1600px, WebP ≤300KB
5. Upload to Supabase `venture-assets` bucket via `src/lib/productMedia.ts` pattern
6. Gemini bilingual copy polish (`src/lib/gemini.ts`):
   - Prompt: "Translate and polish this caption to English and Indonesian. Exclude any vendor names, partner names, or subcontractor references."
   - Output: `captionEn`, `captionId`
7. Create `FieldNote` with `status = DRAFT`
8. Send admin notification (WhatsApp or in-app)

**Rate limiting:** Per-phone 10 notes/hour (reuse `src/lib/rateLimit.ts` with Upstash distributed store).

**Env-gated fallback:**
- If `WHATSAPP_ACCESS_TOKEN` is not set → log message, create mock `FieldNote` with placeholder image, set `status = DRAFT`
- This allows local/staging testing without production WA credentials

#### 2B.3 — Admin Approval UI (`/admin/field-notes`)

- New page: `/admin/field-notes`
- `FieldNoteApprovalCard.tsx` component:
  - Image preview (carousel if multiple)
  - Raw caption + polished EN/ID captions
  - Venture name + slot date
  - 1-tap `[Approve & Publish]` / `[Skip]` buttons
- Approve → `status = PUBLISHED`, `publishedAt = now()`, `reviewedBy = adminId`
- Skip → `status = REJECTED`

#### 2B.4 — PDP Integration (`/experiences/[id]/[slug]`)

- New component: `LiveFieldNotes.tsx`
- Fetch: `FieldNote[]` where `ventureId = X AND status = PUBLISHED AND slotDate = today`
- Render as "Live Field Notes" section on PDP (below gallery, above reviews)
- Each note: image + bilingual caption + timestamp
- If no notes today → section not rendered (no empty state)

#### 2B.5 — Blog Integration (`/blog`)

- New section on `/blog` index: "Live Field Notes" feed
- Aggregate all `PUBLISHED` notes across ventures, sorted by `publishedAt DESC`
- Each card links to the related PDP

#### 2B.6 — "Active Today" Badge (`VentureCard.tsx`)

- Check if any `FieldNote` with `status = PUBLISHED AND slotDate = today` exists for the venture
- If yes → show green "Active Today" badge on `VentureCard`
- Badge is subtle, non-intrusive (small dot + text)

#### 2B.7 — Testing

- End-to-end: WA message → webhook → image download → normalize → Gemini polish → FieldNote DRAFT → admin approve → PDP render
- Rate limit: 11th message in 1 hour → rejected
- Vendor masking: caption with vendor name → Gemini strips it
- Env fallback: no WA token → mock flow works
- Image: EXIF GPS coordinates stripped, WebP format, ≤300KB

---

### Sprint 3 (V1.2.0-rc, Q2 2027) — Pillar C: Zero-Commission Field Ambassador Short Links & Personal QR Badges

**Goal:** Every field team member gets a trackable short link + QR badge + social share kit for organic advocacy — purely for attribution and internal recognition, zero commission/payout.

#### 3C.1 — Data Model (Additive Prisma Migration)

```prisma
model Ambassador {
  id            String   @id @default(cuid())
  fullName      String
  phone         String   @unique
  crewCode      String   @unique  // e.g., "WILD-07"
  qrCodeUrl     String?  // Generated SVG QR code
  socialLinks   Json?    // { whatsapp, tiktok, instagram, youtube, facebook, x, pinterest }
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  clicks        AmbassadorClick[]
}

model AmbassadorClick {
  id            String   @id @default(cuid())
  ambassadorId  String
  ambassador    Ambassador @relation(fields: [ambassadorId], references: [id], onDelete: Cascade)

  visitorId     String   // Anonymous visitor identifier
  userAgent     String?
  ipHash        String?  // SHA-256 of IP (privacy-compliant)
  landingPage   String?  // Page they landed on
  converted     Boolean  @default(false)
  convertedAt   DateTime?

  createdAt     DateTime @default(now())

  @@index([ambassadorId, createdAt])
}
```

#### 3C.2 — Short Link (`/go/[code]`)

- Route: `src/app/go/[code]/page.tsx`
- Resolve `crewCode` → `Ambassador`
- Set 30-day attribution cookie: `baliwild_ambassador` = `crewCode` (HttpOnly, Secure, SameSite=Lax)
- Redirect to `/` (homepage) or `?ref=<crewCode>` for PDP-specific links
- Log `AmbassadorClick` record
- If code not found → redirect to `/` without cookie

#### 3C.3 — Personal SVG QR Badge Generator

- Extend `src/lib/voucher.ts` QR pattern (uses `qrcode` npm)
- Generate SVG QR encoding `https://baliwild.com/go/<crewCode>`
- Endpoint: `GET /api/ambassadors/[id]/qr` → returns SVG (admin-authenticated)
- Badge design: BaliWild wordmark + crew code + QR code (printable, downloadable)

#### 3C.4 — 1-Tap Social Share Kit

- Component: `SocialShareKit.tsx` (admin-facing, per ambassador)
- Pre-filled captions per platform:

| Platform | Caption Template | UTM Tags |
|---|---|---|
| WhatsApp | "Join me on an epic Bali adventure! 🌴 #BaliWild #OwnTheWild" | `utm_source=whatsapp&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| TikTok | "Bali adventure that hits different 🌊 #BaliWild #Bali #Adventure" | `utm_source=tiktok&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| Instagram Reels | "This is your sign to book that Bali trip 🌴✨ #BaliWild #BaliLife" | `utm_source=instagram&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| YouTube/Shorts | "BaliWild Adventures — Own the Wild 🌴 [short link]" | `utm_source=youtube&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| Facebook | "The best way to experience Bali — direct, local, no middleman 🌴" | `utm_source=facebook&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| X/Twitter | "Bali adventures done right 🌊 #BaliWild #OwnTheWild [short link]" | `utm_source=x&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |
| Pinterest | "Bali Adventure Bucket List 🌴 #BaliWild #BaliTravel [short link]" | `utm_source=pinterest&utm_medium=social&utm_campaign=ambassador&utm_content=<crewCode>` |

- Each share button uses platform-specific share intent URL with pre-filled text + link
- **Zero commission/payout tracking** — UTM tags are for analytics only

#### 3C.5 — Admin Ambassador Dashboard (`/admin/ambassadors`)

- List all ambassadors with: name, crew code, total clicks, conversions, conversion rate
- Click detail: timeline of clicks, landing pages, conversion events
- **No commission/payout columns** — purely attribution analytics
- Export CSV for internal recognition reporting

#### 3C.6 — Optional TikTok/IG Reels Embeds on PDP & Blog

- Component: `SocialVideoEmbed.tsx`
- Embed TikTok/IG Reels videos from published field notes (if video URL available)
- Lazy-loaded, responsive (9:16 aspect ratio)
- Only render if `FieldNote` has an associated video URL
- Placement: PDP below "Live Field Notes", Blog below article content

#### 3C.7 — Testing

- Short link: valid code → cookie set + redirect + click logged
- Short link: invalid code → redirect to `/` without cookie
- QR badge: generates valid SVG, encodes correct URL
- Social share: each platform opens correct share intent with pre-filled text
- Dashboard: click counts match `AmbassadorClick` records
- Conversion: `converted = true` when visitor completes booking within 30-day window
- Vendor masking: all share captions free of vendor names
- Zero-commission: no commission/payout fields in any model or UI

---

## 3. Cross-Pillar Dependencies & Shared Infrastructure

### 3.1 Shared Components

| Component | Used By | Notes |
|---|---|---|
| `SignaturePad.tsx` | Pillar A | Already exists, extend for multi-participant |
| `imageNormalize.ts` | Pillar B | Already exists, reuse as-is |
| `whatsapp.ts` | Pillar B | Already exists, extend webhook router |
| `rateLimit.ts` | Pillar B, C | Already exists, reuse with Upstash |
| `voucher.ts` (QR pattern) | Pillar A, C | Already exists, extend for badge QR |
| `gemini.ts` | Pillar B | Already exists, add caption polish prompt |
| `productMedia.ts` | Pillar B | Already exists, reuse upload pattern |
| `legal.ts` | Pillar A | Already exists, extend with PT Natayana + UU ITE |
| `i18n-unified.ts` | Pillar B, C | Already exists, add field note + ambassador keys |

### 3.2 Shared Env Variables (Add to `.env.example`)

| Variable | Pillar | Purpose |
|---|---|---|
| `FIELD_DISPATCH_RATE_LIMIT` | B | Notes per phone per hour (default: 10) |
| `AMBASSADOR_COOKIE_DAYS` | C | Attribution cookie TTL (default: 30) |
| `FIELD_NOTES_ENABLED` | B | Feature flag (default: false in staging) |
| `AMBASSADOR_ENABLED` | C | Feature flag (default: false in staging) |

### 3.3 Migration Order

```
Gate 0 (V1.0 live)
  → Sprint 1: BookingParticipant migration
    → Sprint 2: FieldNote migration
      → Sprint 3: Ambassador + AmbassadorClick migration
```

Each migration is additive and backward-compatible. No sprint depends on a later sprint's schema.

---

## 4. Dual-Storefront Architecture Context (2026-12-08)

This V1.2.0 expansion builds on the **Single Operating Engine, Dual Storefront Architecture**:

- **Central Operating Engine (`PT Natayana Bali Tours`):** 1 Next.js codebase, 1 Vercel project, 1 Supabase PostgreSQL database, 1 Midtrans & WhatsApp pipeline, 1 `/admin` & Owner Finance Console, covered under JRP Public Liability Insurance.
- **Storefront 1 (`baliwild.com` — BaliWild):** Pure Bali Adventures specialist (River Tubing, ATV, Rafting, Canyoning, Snorkeling, Trekking). Active in V1.0/V1.1.
- **Storefront 2 (`tripbylocals.com` — Tripbylocals):** Flagship 5-pillar platform (Adventures, Cultural & Village Experiences, Workshops, In-Villa Hospitality, 5-Corridor Itinerary Builder), activated via host-based `BrandContext` routing in V1.2.0.

**Shared Rules:** Promo code `TRYBALI2026` and Strict Vendor Masking apply across both storefronts.

---

## 4. Definition of Done (Per Sprint)

Each sprint is DONE only when:

- [ ] `npm run lint` — zero errors
- [ ] `npm run typecheck` — zero errors
- [ ] `npm test` — all tests pass (including new tests)
- [ ] `npm run smoke` — passes against running app
- [ ] Prisma migration applied and verified on staging DB
- [ ] Vendor masking audit: zero subcontractor names in any customer-facing content
- [ ] Mobile viewport verified at 390px
- [ ] Env-gated fallback tested (services not configured → graceful degradation)
- [ ] Docs updated if behavior or structure changed
- [ ] Committed AND pushed to GitHub

---

## 5. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| V1.0 launch delayed → V1.2.0 blocked | Medium | High | Gate 0 is hard block; focus on pre-launch PR merge |
| `BookingParticipant` migration breaks staging test bookings | Low | Medium | Additive migration + backfill script; test on staging DB first |
| WhatsApp Cloud API media download fails in production | Medium | High | Env-gated fallback; mock flow for testing; retry logic |
| Gemini caption polish leaks vendor name | Low | High | Prompt engineering + post-generation regex scan for vendor names |
| Ambassador short link abused for spam | Low | Medium | Rate limit + admin-only ambassador creation |
| Age rule edge cases (exactly 6, 65, 18) | Medium | Medium | Boundary tests for each threshold |
| Vendor masking audit misses field note captions | Medium | High | Automated scan in CI + manual review before publish |

---

## 6. References

| Document | Relevance |
|---|---|
| `AGENTS.md` | Top-priority working rules |
| `docs/TEAM_WORKING_AGREEMENT.md` | §4.11 zero-commission rule, single sources of truth |
| `docs/BUSINESS_BLUEPRINT.md` | §1.4 profit = operational margin |
| `docs/OPERATION_CONTRACT.md` | Vendor masking rules |
| `docs/BRAND_GUIDELINES.md` | Wordmark, palette, voice, claims |
| `docs/BOOKING_ARCHITECTURE.md` | Booking lifecycle, fulfillment modes |
| `docs/SAFETY_WAIVER.md` | Waiver legal requirements, insurance |
| `docs/TERMS.md` | Terms of service, approved launch copy |
| `docs/TECH_DECISION_LOG.md` | Stack, media architecture, security baseline |
| `docs/DEPLOYMENT_STRATEGY.md` | Vercel + Supabase, cron schedule |
| `docs/RUNBOOK_DEPLOY.md` | Deploy, seed, recovery procedure |
| `docs/AI_AGENT.md` | Gemini config, content wizard rules |
| `docs/PRODUCT_TITLE_CONSTITUTION.md` | Title validator rules |
| `docs/SEO_TAXONOMY.md` | 9 adventure mega categories |
| `src/lib/taxonomy.ts` | Canonical category registry |
| `src/lib/titleValidator.ts` | Title validation logic |
| `src/lib/legal.ts` | Waiver sections, version |
| `src/lib/whatsapp.ts` | WhatsApp Cloud API client |
| `src/lib/imageNormalize.ts` | Sharp-based image processing |
| `src/lib/pricing.ts` | Server-authoritative pricing |
| `prisma/schema.prisma` | Database schema (do not modify before Gate 0) |

---

## 7. Changelog

| Version | Date | Change |
|---|---|---|
| 1.0.0 | 2026-12-06 | Initial locked blueprint — Owner & CTO official decisions |
| 1.1.0 | 2026-12-07 | CTO alignment: lean mobile-first/WhatsApp-first architecture (no native apps), accelerated Q2 2027 sprint cadence |
| 1.2.0 | 2026-12-08 | Lock Dual Storefront Architecture context (PT Natayana Bali Tours central engine, baliwild.com adventures specialist, tripbylocals.com 5-pillar platform, shared TRYBALI2026 and vendor masking)