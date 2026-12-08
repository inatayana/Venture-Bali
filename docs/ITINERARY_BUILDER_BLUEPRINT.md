# Itinerary Builder Blueprint — Smart 5-Corridor Geo-Routed Planner

> **Version:** 1.2.0
> **Status:** LOCKED — CTO Official Decision (2026-12-06)
> **Audience:** All AI agents and human developers working on BaliWild
> **Authority:** Single source of truth for the 3-pillar product architecture and the `/itineraries` Smart 5-Corridor Geo-Routed Itinerary Builder. If any other doc conflicts with the locked decisions here for itinerary scope, this document wins.
> **Prerequisite:** V1.0 must be live on `main` (Gate 0) before any itinerary schema or route work begins.
> **Cross-references:** `docs/V1_2_EXPANSION_BLUEPRINT.md` (Pillars A/B/C), `AGENTS.md`, `docs/OPERATION_CONTRACT.md`, `docs/TEAM_WORKING_AGREEMENT.md §4.11`, `docs/BRAND_GUIDELINES.md`, `docs/BOOKING_ARCHITECTURE.md`, `docs/SEO_TAXONOMY.md`.

---

## 1. Strategic Vision & 3-Pillar Product Architecture (PT Natayana Bali Tours)

BaliWild is operated by **PT Natayana Bali Tours** and expands across three complementary product pillars. All three pillars share a single canonical product surface (`/experiences/[id]/[slug]` and `/activities/[category]`) so the brand remains unified, SEO-authoritative, and operationally simple.

### Pillar 1 — Bali Adventures (V1.0 Foundation)

**Status:** Live at V1.0 (Gate 0).

The core adventure catalogue — the 9 adventure mega categories defined in `src/lib/taxonomy.ts` and `docs/SEO_TAXONOMY.md`:

- Guided river tubing (Pakerisan Hidden Canyon)
- Jungle ATV
- White-water rafting
- Snorkeling
- Cycling
- Trekking
- Canyoning
- Water sports
- Combo adventure packages

**Rules:**
- Only the 9 adventure mega categories are permitted. No hotels, flights, pure transport, or restaurants (per `AGENTS.md §9`).
- Product titles MUST pass `src/lib/titleValidator.ts` (45–60 chars, keyword in first 25, Title Case, no brand name, no vendor name, no emoji).
- Booking modes: `SELF_DRIVE` (default), `SHARED_TRANSFER`, `PRIVATE_TRANSFER` — never separate SKUs.

### Pillar 2 — Bali Experiences & Seamless Transport (V1.1 Expansion)

**Status:** Planned — Gate 1 (V1.1).

Non-adventure but high-margin local experiences and transport services, all sold under the BaliWild brand:

- **Ubud silver jewelry workshops** — up to 5g silver included; excess at IDR 75,000/g.
- **Gianyar night market & culinary tours** — guided local food experiences.
- **Cultural village compounds & Melukat purification** — authentic Balinese cultural and spiritual experiences.
- **Private car charters** — full-day or half-day with driver.
- **Airport transfers** — arrival/departure.

**Rules:**
- All Pillar 2 listings use canonical `/experiences/[id]/[slug]` and `/activities/[category]` — never a separate booking surface.
- Transport is a booking mode / add-on, never a standalone SKU (per `docs/BOOKING_ARCHITECTURE.md`).
- Silver workshop pricing: base includes up to 5g; excess billed at IDR 75,000/g (server-authoritative via `computeQuote`).
- Strict vendor masking: no subcontractor identity in any listing, confirmation, or SEO metadata.
- Age rules: default `6–65`, per-product `minAge`/`maxAge` override.

### Pillar 3 — In-Villa Hospitality & Wellness Services (V1.1–V1.2 Expansion)

**Status:** Planned — Gate 1–2 (V1.1–V1.2).

Seamless in-villa services positioned as **trip & recovery add-ons** — not a separate hospitality brand — so BaliWild retains a sharp adventure-and-local-experience identity:

- In-villa massage & spa
- In-villa nails & beauty care (max capacity rules enforced)
- Private chef
- Personal photographer
- Traditional Balinese healing

**Rules:**
- Positioned as add-ons to adventure/experience bookings and as recovery components in itinerary day loops.
- Max capacity rules enforced per service (e.g., therapist-to-guest ratios, beauty care station limits).
- In-villa services require a confirmed same-day or next-day adventure/experience booking (bundle dependency).
- Strict vendor masking: all in-villa services operate under BaliWild / PT Natayana Bali Tours.
- Insurance scope: in-villa wellness services must fall within active Public Liability coverage; excluded high-risk treatments are flagged and blocked at booking.

---

## 2. The 5 Bali Route Corridors & Anti-Zigzag Routing Engine (`/itineraries` — V1.2+)

**Status:** Planned — Gate 2 (V1.2+), after Pillars A/B/C from `docs/V1_2_EXPANSION_BLUEPRINT.md` are live.

### 2.1 Problem Statement

The #1 pain point for first-time Bali travelers is **exhausting, chaotic cross-island zigzag routing** — e.g., staying in Uluwatu while chaining Lovina/Singaraja → Menjangan → Lempuyang in one chaotic loop, spending 6+ hours/day in a car. The Itinerary Builder solves this by grouping activities into **single-corridor day loops** ordered from nearest to farthest landmark.

### 2.2 Origin-First Planning Flow

The traveler selects three inputs before any itinerary is generated:

1. **Stay Zone / Pickup Origin** — one of the 5 corridors (determines the home base for all day loops).
2. **Trip Duration & Group Profile** — number of days + traveler mix (adults, kids with ages; default age range `6–65`, per-product `minAge`/`maxAge` override).
3. **Preferred Pace & Interests** — relaxed / balanced / packed; interest tags (adventure, culture, wellness, culinary, photography).

### 2.3 The 5 Geographic Corridors

| # | Corridor | Zones / Landmarks |
|---|---|---|
| 1 | **South Corridor** | Uluwatu, Bukit, Nusa Dua, Jimbaran, Kuta, Seminyak, Canggu |
| 2 | **Central Corridor** | Ubud, Tampaksiring, Gianyar, Tegalalang, Kintamani |
| 3 | **East Corridor** | Sidemen, Candidasa, Karangasem, Lempuyang, Tirta Gangga, Amed |
| 4 | **North Corridor** | Bedugul, Munduk, Lovina, Singaraja |
| 5 | **West Corridor** | Tabanan, Tanah Lot, Batukaru, Pemuteran, West Bali National Park / Menjangan |

### 2.4 Travel-Time Matrix

A corridor-to-corridor travel-time matrix (in minutes, by vehicle class) governs whether an activity is:
- **Same-corridor** (always sequenced into the day loop), or
- **Cross-corridor** (flagged with a travel-time warning; only allowed if the traveler explicitly opts into a "transfer day").

The matrix is a static, versioned data file (e.g., `src/data/corridorTravelMatrix.ts`) — no runtime routing API. Values are conservative estimates by `VehicleClass` (`SELF_DRIVE`, `SHARED_TRANSFER`, `PRIVATE_TRANSFER`).

### 2.5 Same-Corridor Day Sequencing & En-Route Bundling

For each day of the itinerary:

1. **Filter** all bookable products to the traveler's stay corridor.
2. **Order** activities from nearest to farthest landmark (anti-zigzag: no returning to the stay zone mid-loop).
3. **Pair** morning adventures with en-route cultural/lunch stops (Pillar 2) on the same corridor.
4. **Append** afternoon in-villa wellness/recovery (Pillar 3) at the guest's stay zone.
5. **Respect** per-product `minAge`/`maxAge`, group profile, and preferred pace.
6. **Attach** the unified All-Inclusive Private Corridor Transport leg (see §2.7) covering door-to-door pickup, all en-route transfers, and final drop-off.
7. **Emit** a day loop with: timeline, unified transport leg, activity cards, and a single "Add all to cart" action.

### 2.6 Smart Bundle Pricing

- Each itinerary day is a bundle of 2–4 items (adventure + cultural/culinary + wellness) **plus 1 unified corridor transport leg**.
- Pricing uses the existing server-authoritative `computeQuote` (`src/lib/pricing.ts`) per item; the bundle total is the sum of item quotes **plus the single corridor transport quote** (see §2.7).
- **Zero-commission model** (per `TEAM_WORKING_AGREEMENT.md §4.11`): no referral/affiliate fees; margin is operational only.
- Promo/coupon stacking rules unchanged (promo + coupon never stack).

### 2.7 All-Inclusive Door-to-Door Corridor Transport (Mandatory)

**Every One-Click Corridor Bundle automatically includes private door-to-door transport — guests never arrange separate transport outside BaliWild.**

#### 2.7.1 Seamless Door-to-Door Rule

- **Pickup:** Private hotel/villa pickup at the guest's stay origin.
- **En-route transfers:** All transfers between bundled stops within the day loop.
- **Drop-off:** Final return to the guest's stay origin.
- **Zero external transport needed:** The bundle is fully self-contained; no separate taxi, ride-hailing, or rental car required.

#### 2.7.2 Single-Loop Corridor Efficiency

- Instead of charging duplicate round-trip transfers per activity, the bundle engine prices **1 unified corridor vehicle + licensed local driver** for the day's entire sequence.
- The route follows a **nearest-to-farthest loop** within the selected Bali corridor, returning smoothly along the same corridor to the guest's stay zone (no mid-loop return to origin).
- This eliminates redundant transfer legs and reduces both cost and travel fatigue.

#### 2.7.3 Pax-Aware Vehicle Sizing

The bundled transport leg is automatically sized by total party size (`adults + children`):

| Party Size | Vehicle Allocation | Example Class |
|---|---|---|
| 1–5 guests | 1 Private MPV | Toyota Xenia / Avanza class |
| 6–12 guests | 1 Private Mini-Bus | Toyota HiAce class |
| 13+ guests | Multi-Vehicle Fleet Allocation | Multiple MPVs / Mini-Buses |

#### 2.7.4 Origin-Zone Distance Tier Pricing

Pickup/drop-off distance tiers are computed from the guest's **Stay Origin Zone** (South / Central / East / North / West) to the target corridor:

- Each corridor pair has a defined distance tier (e.g., South→Central, South→East).
- The transport quote = base vehicle rate (by vehicle class) + distance tier surcharge (by origin→corridor pair).
- Pricing is 100% transparent at checkout — no hidden surcharges.

#### 2.7.5 Vendor Masking

- All vehicles and drivers are presented seamlessly as **BaliWild Private Chauffeur & Transport** under PT Natayana Bali Tours.
- **Never expose** subcontractor/partner identities on: itinerary pages, transport cards, checkout, confirmations, or driver manifests shown to the guest.
- Internal driver manifests use BaliWild branding; partners receive only date/slot/pax/meeting point/notes.

---

## 3. Operational, Legal & Insurance Guardrails

### 3.1 Strict Vendor Masking (`docs/OPERATION_CONTRACT.md`)

- Every bundled experience, transport leg, and in-villa service operates exclusively under **BaliWild (PT Natayana Bali Tours)**.
- **Never expose** subcontractor/partner identities on: itinerary pages, day-loop cards, transport legs, checkout, confirmations, or SEO metadata.
- Internal instruction sheets (driver manifests, vendor vouchers) use BaliWild branding; partners receive only date/slot/pax/meeting point/notes.

### 3.2 Insurance & Safety Compliance

- Respect per-product `minAge`/`maxAge` (default `6–65`) and safety contraindications (health/pregnancy/alcohol declarations).
- Enforce multi-pax digital waivers per participant (Pillar A of `docs/V1_2_EXPANSION_BLUEPRINT.md`) — every traveler in the itinerary must have a signed waiver before the first activity.
- Active Public Liability Insurance scope: high-risk categories excluded from coverage are flagged in the planner and blocked from bundling; the traveler is offered a compliant alternative.
- Incident reporting per `docs/SAFETY_WAIVER.md` (≤30 min verbal, ≤2h written, ≤24h full report).

### 3.3 Zero-Commission Model (`docs/TEAM_WORKING_AGREEMENT.md §4.11`)

- Pricing and bundling rely strictly on **net operational margin**, never referral/affiliate fees.
- No commission fields, payout logic, or affiliate tracking in any itinerary data model.

### 3.4 Lean Mobile-First & WhatsApp-First Architecture

- **100% mobile-first web/PWA + WhatsApp Cloud API.** No separate native iOS/Android apps, no separate driver GPS apps, no biometric e-KYC, and no self-service vendor extranets.
- These are excluded because they conflict with **Strict Vendor Masking** (`docs/OPERATION_CONTRACT.md`) and our lean infrastructure principles — a single web surface under BaliWild branding reduces attack surface, eliminates app store friction, and keeps vendor identities masked.
- WhatsApp is the primary field-ops channel; web/PWA is the primary guest & admin surface. No parallel native app tracks.

---

## 4. Dual-Storefront Architecture Context (2026-12-08)

This blueprint operates under the **Single Operating Engine, Dual Storefront Architecture**:

- **Central Operating Engine (`PT Natayana Bali Tours`):** 1 Next.js codebase, 1 Vercel project, 1 Supabase PostgreSQL database, 1 Midtrans & WhatsApp pipeline, 1 `/admin` & Owner Finance Console, covered under JRP Public Liability Insurance.
- **Storefront 1 (`baliwild.com` — BaliWild):** Pure Bali Adventures specialist (River Tubing, ATV, Rafting, Canyoning, Snorkeling, Trekking). Active in V1.0/V1.1.
- **Storefront 2 (`tripbylocals.com` — Tripbylocals):** Flagship 5-pillar platform (Adventures, Cultural & Village Experiences, Workshops, In-Villa Hospitality, 5-Corridor Itinerary Builder), activated via host-based `BrandContext` routing in V1.2.0.

**Shared Rules:** Promo code `TRYBALI2026` and Strict Vendor Masking apply across both storefronts.

---

## 5. Phased Release Workflow (Gate Discipline)

### Gate 0 (Now — V1.0)

- Finish pre-launch PRs on `origin/staging` (`fix/review-integrity-and-ui`, `feat/admin-hybrid-content`, `feat/blog-shoppable-ux`, `feat/ai-concierge-upgrade`).
- Deploy V1.0 (Pillar 1 — Bali Adventures) to `main`.
- **Zero DB migrations for the itinerary builder before V1.0 launch.**

### Gate 1 (V1.1, Q1 2027)

- Onboard Pillar 2 (Experiences & Transport) and Pillar 3 (In-Villa Hospitality) listings under canonical `/experiences/[id]/[slug]` & `/activities/[category]`.
- Tag every listing with its corridor (South/Central/East/North/West) via a `corridor` field.
- No `/itineraries` UI yet — corridor tags are data-only.

### Gate 2 (V1.2+, Q2 2027)

- Build `/itineraries` corridor planner UI (origin-first flow, 5-corridor selector, day-loop generation).
- Smart bundle pricing + single-checkout multi-item cart.
- **Depends on:** Pillar A (Multi-Pax Waiver), Pillar B (Live Field Dispatch), and Pillar C (Zero-Commission Field Ambassador QR) from `docs/V1_2_EXPANSION_BLUEPRINT.md` being live.

### Dependency Chain

```
Gate 0 (V1.0 live)
  → Gate 1 (Pillar 2 + 3 listings + corridor tags)
    → Pillars A/B/C (docs/V1_2_EXPANSION_BLUEPRINT.md)
      → Gate 2 (/itineraries planner + bundle pricing + single checkout)
```

---

## 5. Data Model Implications (Deferred — Gate 2)

The following are **planned** schema additions for Gate 2. They MUST NOT be created before Gate 0 + Pillars A/B/C are live.

| Model | Purpose | Key Fields |
|---|---|---|
| `Corridor` | The 5 geographic corridors | `id`, `name`, `slug`, `zones` (Json) |
| `CorridorTravelTime` | Travel-time matrix | `fromCorridorId`, `toCorridorId`, `vehicleClass`, `minutes` |
| `CorridorDistanceTier` | Origin-zone to corridor pricing | `fromCorridorId`, `toCorridorId`, `tier`, `surchargeIdr` |
| `Itinerary` | A generated plan | `id`, `stayCorridorId`, `durationDays`, `groupProfile` (Json), `pace`, `interests` (Json), `status` |
| `ItineraryDay` | One day loop | `itineraryId`, `dayIndex`, `corridorId`, `items` (Json), `travelMinutes`, `transportVehicleClass`, `transportQuoteIdr` |
| `ItineraryItem` | One item in a day | `dayId`, `itemType` (ADVENTURE/EXPERIENCE/WELLNESS/TRANSPORT), `ventureId`, `variantId`, `travelMinutesFromPrev` |

**Rules:**
- Additive, idempotent migrations only.
- `Venture.corridor` field added in Gate 1 (taggable, nullable for pre-Gate-1 listings).
- No itinerary model references vendor identity in any public-facing field.
- `ItineraryDay.transportVehicleClass` is derived from party size (`MPV` / `MINI_BUS` / `MULTI_VEHICLE`) per §2.7.3.
- `ItineraryDay.transportQuoteIdr` is computed server-side via `computeQuote` + `CorridorDistanceTier` per §2.7.4.

---

## 6. Canonical URL Architecture (Itinerary Scope)

| Route | Purpose | Gate |
|---|---|---|
| `/itineraries` | Planner entry (origin-first flow) | Gate 2 |
| `/itineraries/[id]` | Saved/shared itinerary view | Gate 2 |
| `/experiences/[id]/[slug]` | Canonical product page (all pillars) | V1.0+ |
| `/activities/[category]` | Category hub (all pillars) | V1.0+ |

**Rules:**
- `/itineraries` is a v1.2+ feature; do not create stub routes before Gate 2.
- Itinerary pages are noindex until Gate 2 ships (avoid thin-content SEO).
- All bookable items in an itinerary link to canonical `/experiences/[id]/[slug]`.

---

## 7. Verification & Definition of Done

This blueprint is docs-only. For the future Gate 2 implementation, DoD includes:

- [ ] `npm run lint`, `npm run typecheck`, `npm test` all pass
- [ ] Corridor travel-time matrix validated against real drive times
- [ ] Anti-zigzag: no day loop returns to stay zone mid-loop
- [ ] All-inclusive transport: every bundle includes door-to-door pickup, en-route transfers, and drop-off
- [ ] Pax-aware vehicle sizing: 1–5 MPV, 6–12 Mini-Bus, 13+ Multi-Vehicle
- [ ] Origin-zone distance tier pricing: transparent, no hidden surcharges
- [ ] Age rules enforced (`6–65` default, per-product override)
- [ ] Multi-pax waiver enforced before first activity
- [ ] Vendor masking audit: zero subcontractor names in any itinerary or transport surface
- [ ] Zero-commission: no commission/payout fields
- [ ] Mobile-first at 390px
- [ ] Itinerary pages noindex until public launch

---

## 8. References

| Document | Relevance |
|---|---|
| `AGENTS.md` | Top-priority working rules |
| `docs/V1_2_EXPANSION_BLUEPRINT.md` | Pillars A/B/C (waiver, dispatch, ambassador) |
| `docs/TEAM_WORKING_AGREEMENT.md` | §4.11 zero-commission rule |
| `docs/OPERATION_CONTRACT.md` | Vendor masking rules |
| `docs/BRAND_GUIDELINES.md` | Wordmark, palette, voice |
| `docs/BOOKING_ARCHITECTURE.md` | Booking modes, fulfillment |
| `docs/SAFETY_WAIVER.md` | Insurance, waivers, incident reporting |
| `docs/SEO_TAXONOMY.md` | 9 adventure mega categories |
| `docs/PRODUCT_TITLE_CONSTITUTION.md` | Title validator rules |
| `src/lib/taxonomy.ts` | Canonical category registry |
| `src/lib/pricing.ts` | Server-authoritative pricing (`computeQuote`) |
| `src/lib/titleValidator.ts` | Title validation |
| `prisma/schema.prisma` | Database schema (do not modify before Gate 0) |

---

## 9. Changelog

| Version | Date | Change |
|---|---|---|
| 1.0.0 | 2026-12-06 | Initial locked blueprint — CTO official decision |
| 1.1.0 | 2026-12-06 | Added mandatory All-Inclusive Door-to-Door Corridor Transport (§2.7): single-loop efficiency, pax-aware vehicle sizing, origin-zone distance tier pricing, vendor-masked BaliWild Private Chauffeur & Transport |
| 1.2.0 | 2026-12-07 | CTO alignment: lean mobile-first/WhatsApp-first architecture (no native apps), accelerated Q1-Q2 2027 gate cadence |
| 1.3.0 | 2026-12-08 | Lock Dual Storefront Architecture context (PT Natayana Bali Tours central engine, baliwild.com adventures specialist, tripbylocals.com 5-pillar platform, shared TRYBALI2026 and vendor masking)