# BaliWild Long-Term Vision — Sustainability & Growth Architecture

> **Version:** 1.1.0
> **Status:** LOCKED — Founder & Owner Official Decision (2026-12-06)
> **Audience:** All AI agents and human developers working on BaliWild
> **Authority:** This is the permanent, canonical long-term vision document. Every current and future engineering agent MUST read this before starting any work. If any other doc conflicts with the locked decisions here for long-term scope, this document wins.
> **Cross-references:** `AGENTS.md`, `docs/V1_2_EXPANSION_BLUEPRINT.md`, `docs/ITINERARY_BUILDER_BLUEPRINT.md`, `docs/OPERATION_CONTRACT.md`, `docs/TEAM_WORKING_AGREEMENT.md §4.11`, `docs/BUSINESS_BLUEPRINT.md`, `docs/BRAND_GUIDELINES.md`, `docs/BOOKING_ARCHITECTURE.md`, `docs/SAFETY_WAIVER.md`.

---

## 1. Founder's Long-Term Mission & Core Business Invariants

### 1.1 Vision

Build **`baliwild.com`** (**PT Natayana Bali Tours**) not as a one-off website, but as a **continuously evolving, self-sustaining vertical Bali tourism & hospitality operating system** that steadily reduces reliance on 20%–30% foreign OTA commissions (GetYourGuide, Klook, Viator, Airbnb, Traveloka).

The end state: a direct-booking flywheel where every guest becomes a repeat direct customer and every field crew member becomes a zero-commission brand ambassador — compounding local Bali economic sovereignty year over year.

### 1.2 Strict Vendor Masking (`docs/OPERATION_CONTRACT.md`)

- Every experience, transport leg, in-villa service, waiver, AI concierge reply, alumni voucher, field note, and itinerary bundle operates exclusively under **BaliWild / PT Natayana Bali Tours**.
- **Zero subcontractor exposure** on any customer-facing surface: PDP, product cards, booking flow, checkout, email/WhatsApp confirmations, alumni passes, field notes, blog content, itinerary pages, SEO metadata, structured data, and AI-generated copy.
- Vendor fields (`vendorId`, vendor name, contact, logo) live only in internal admin tables and internal API payloads. Never in public-facing view models.
- Internal instruction sheets (driver manifests, vendor vouchers) use BaliWild branding; partners receive only date/slot/pax/meeting point/notes.

### 1.3 Zero-Commission / Net-Margin Model (`docs/TEAM_WORKING_AGREEMENT.md §4.11` & `docs/BUSINESS_BLUEPRINT.md §1.4`)

- **Strictly NO referral fees, affiliate commissions, or payouts.** This is a core business invariant, not a technical limitation.
- All B2B partner pricing, crew attribution (ambassador analytics), and guest coupons rely strictly on **direct operational margin** — buy at wholesale, sell at retail, keep the spread.
- The Field Ambassador Program (Pillar C) is **attribution & analytics only** — zero payout, zero commission tracking for financial purposes.
- Any future proposal to add commission/payout functionality requires: (a) explicit owner decision, (b) update to `TEAM_WORKING_AGREEMENT.md §4.11`, (c) update to `BUSINESS_BLUEPRINT.md`, (d) legal review.

### 1.4 Product Guardrails (Inherited from `AGENTS.md §9`)

- Only the 9 adventure mega categories (`src/lib/taxonomy.ts`). No hotels, flights, pure transport, or restaurants as standalone SKUs.
- Product titles MUST pass `src/lib/titleValidator.ts` (45–60 chars, keyword in first 25, Title Case, no brand name, no vendor name, no emoji).
- Booking modes: `SELF_DRIVE` (default), `SHARED_TRANSFER`, `PRIVATE_TRANSFER` — never separate SKUs.
- All prices stored as IDR integers; USD is display-only via the config rate.

### 1.5 Lean Mobile-First & WhatsApp-First Architecture

- **100% mobile-first web/PWA + WhatsApp Cloud API.** No separate native iOS/Android apps, no separate driver GPS apps, no biometric e-KYC, and no self-service vendor extranets.
- These are excluded because they conflict with **Strict Vendor Masking** (OPERATION_CONTRACT.md) and our lean infrastructure principles — a single web surface under BaliWild branding reduces attack surface, eliminates app store friction, and keeps vendor identities masked.
- WhatsApp is the primary field-ops channel; web/PWA is the primary guest & admin surface. No parallel native app tracks.

---

## 2. The 5 Strategic Sustainability & Growth Engines (Phased Roadmap)

**Goal:** Capture 2nd and 3rd bookings per guest at **zero customer acquisition cost** by leveraging the warm window immediately after a completed activity.

**Mechanism:**
- **Trigger 1:** Automated WhatsApp/Email within 2 hours of booking confirmation — recommend same-corridor or en-route experiences that complement the booked adventure.
- **Trigger 2:** Automated WhatsApp/Email 2 hours after activity completion — recommend next-day adventures, cultural stops, or in-villa wellness/recovery in the guest's stay zone.
- Example: after Ubud River Tubing → offer en-route Ubud Silver Jewelry Workshop or In-Villa Spa/Massage in the guest's stay zone.

**Rules:**
- Recommendations are strictly same-corridor or origin-corridor (no zigzag cross-island pushes).
- All recommendations respect per-product `minAge`/`maxAge` and group profile.
- Vendor-masked: all copy and links present BaliWild / PT Natayana Bali Tours exclusively.
- Zero-commission: no referral fees; margin is operational only.

### Engine 2 — BaliWild Alumni Pass & Direct Retention Flywheel (`TRYBALI2026` / Alumni Vouchers — V1.1+)

**Goal:** Convert both direct guests and completed OTA guests (post-service delivery, strictly compliant with third-party OTA rules during active trips) into **repeat direct customers** on `baliwild.com`, shrinking 20%–30% OTA commission dependency over time.

**Mechanism:**
- Issue a digital **BaliWild Alumni Pass** alongside post-trip documentation/photos.
- The pass features a valid direct-booking promo code (such as `TRYBALI2026` or personalized alumni voucher codes) valid on `baliwild.com` for repeat bookings or sharing with family/friends visiting Bali.
- Alumni vouchers are shareable — each shared use by a new guest compounds the direct-booking flywheel.

**Rules:**
- OTA guest conversion must strictly comply with third-party OTA terms during active trips — no solicitation that violates partner agreements.
- Alumni voucher codes are single-source-of-truth in the existing `Coupon` model (no new schema needed for V1.1).
- Vendor-masked: alumni pass design and copy present BaliWild exclusively.
- Zero-commission: vouchers are margin-funded, never commission-funded.

### Engine 3 — Smart 5-Corridor Door-to-Door Itinerary Builder (`/itineraries` — V1.2+)

**Goal:** Prevent exhausting cross-island zigzag routes by anchoring plans to the guest's **Stay Origin Zone** and bundling **Bali Adventures + Bali Experiences + In-Villa Hospitality** into **One-Click Corridor Bundles**.

**Mechanism:**
- Traveler selects: (1) Stay Zone / Pickup Origin, (2) Trip Duration & Group Profile, (3) Preferred Pace & Interests.
- The engine groups activities into **single-corridor day loops** ordered nearest-to-farthest, returning smoothly to the stay zone.
- Every bundle includes **all-inclusive door-to-door private pickup & drop-off** — zero external transport needed.
- Pax-aware vehicle sizing: `1–5 pax` MPV, `6–12 pax` HiAce, `13+` multi-vehicle fleet.

**Rules:**
- Full spec in `docs/ITINERARY_BUILDER_BLUEPRINT.md`.
- Depends on Pillars A/B/C (`docs/V1_2_EXPANSION_BLUEPRINT.md`) being live.
- Vendor-masked: all transport presented as **BaliWild Private Chauffeur & Transport**.
- Zero-commission: bundle pricing relies on net operational margin.

### Engine 4 — Field Operations & Zero-Commission Social Flywheel (`V1.2.0`)

**Goal:** Field-proof the operation and turn every crew member into a zero-commission brand ambassador.

**Sub-pillars:**

- **Pillar A — Native Multi-Pax Digital Waiver:**
  - `/trips/[bookingCode]/waiver`, per-product `Venture.minAge` with `6–65` default, parent/guardian co-signature `< 18`, UU ITE compliance.
  - Tied to `/ops` QR check-in with `WAIVER SIGNED` vs `PENDING WAIVER` badge.

- **Pillar B — WhatsApp-to-Web Live Field Dispatch:**
  - Hashtag router (`#tubing`, `#atv`, `#silver`, `#tour`) → EXIF/GPS strip + `.webp` compression + Gemini bilingual EN/ID copy polish (vendor-masked) + 1-tap Admin approval.
  - Approved moments appear on PDP, `/blog` ("Live Field Notes"), and `"Active Today"` badges on product cards.

- **Pillar C — Zero-Commission Field Ambassador Short Links + Personal QR Badges + 1-Tap Social Share Kit:**
  - `baliwild.com/go/<crew-code>` 30-day attribution cookie, personal SVG QR badge, pre-filled captions + UTM tags for WhatsApp, TikTok, Instagram Reels, YouTube/Shorts, Facebook, X/Twitter, and Pinterest.
  - `/admin/ambassadors` analytics dashboard — attribution only, zero payout.

**Rules:**
- Full spec in `docs/V1_2_EXPANSION_BLUEPRINT.md`.
- All three sub-pillars must be live before Engine 3 (`/itineraries`) ships.
- Vendor-masked and zero-commission throughout.

### Engine 5 — B2B Villa & Concierge Net-Rate Portal + Weather/Dynamic Slot Control (`V2.0`, Q3 2027)

**Goal:** Open a high-margin B2B channel and protect 5-star guest safety & reviews through proactive weather/river control.

**Sub-components:**

- **Villa & Concierge Partner Portal:**
  - Enable Bali villas and boutique stays to book adventures and door-to-door corridor bundles for their guests at **wholesale net rates** (compliant with `§4.11`).
  - Net rates are operational-margin-based; no commission layers.

- **1-Click Weather & River Status Alert (`/admin/operations`):**
  - Instantly pause high-risk weather/river slots.
  - Notify booked guests via WhatsApp with free rescheduling or same-corridor indoor alternatives (e.g., Silver Workshop or In-Villa Spa).
  - Protects guest safety and 5-star review scores.

- **First-Party Traveler & Insurance Discipline:**
  - Maintain structured traveler preferences (dietary, mobility, medical) within the first-party data model.
  - Strict alignment with PT Jasa Raharja Putera Public Liability scope.
  - Per-product `minAge`/`maxAge`, safety contraindications, and multi-pax digital waivers enforced before every activity.

**Rules:**
- Vendor-masked: B2B portal presents BaliWild exclusively; net rates never expose retail margins.
- Zero-commission: net-rate B2B is margin-based, never commission-based.
- Insurance scope enforced; excluded high-risk categories flagged and blocked.

---

## 3. Release Gate Discipline (Mandatory Workflow for All Agents)

### Gate 0 (Immediate Priority — V1.0 Revenue Launch)

- Complete and merge remaining Zero-DB-Migration pre-launch PRs:
  - `fix/review-integrity-and-ui`
  - `feat/admin-hybrid-content`
  - `feat/blog-shoppable-ux`
  - `feat/ai-concierge-upgrade`
  - `feat/admin-owner-ledger`
- Run automated headless browser QA (mobile `390px` + desktop `1440px`).
- Deploy `origin/staging` → `main` so `baliwild.com` generates real adventure cashflow first.
- **⛔ HARD BLOCK:** No new Prisma schema migrations before V1.0 is live on `main`.

### Dual-Storefront Architecture Lock (2026-12-08)

**Central Operating Engine (`PT Natayana Bali Tours`):**
- **1 Next.js codebase** → 1 Vercel project (Hobby-tier compatible)
- **1 Supabase PostgreSQL database** (single schema, single API)
- **1 Midtrans payment & webhook pipeline** (shared across both storefronts)
- **1 WhatsApp Cloud API integration** (shared field-ops channel)
- **1 real-time slot & multi-pax waiver system** (shared business logic)
- **1 `/admin` & Owner Finance Console** (`NATAYANA BALI TOURS (TRIPBYLOCALS)` JRP Public Liability Insurance)

**Storefront 1 — `baliwild.com` (`BaliWild` — Pure Bali Adventures Specialist):**
- Focuses exclusively on high-converting outdoor & adrenaline adventures: River Tubing, Ubud Jungle ATV, White Water Rafting, Canyoning, Snorkeling, Mount Batur Sunrise Trekking.
- Locked `BALI WILD` yellow-block identity; legal attribution *"Operated by PT Natayana Bali Tours"*.
- Active first in V1.0 / V1.1.

**Storefront 2 — `tripbylocals.com` (`Tripbylocals` — Flagship 5-Pillar Platform):**
- Activated in V1.2.0 via lightweight host-based `BrandContext` routing on the **exact same codebase and database**.
- Exposes all 5 pillars: Adventures, Cultural & Village Experiences, Workshops (e.g., Ubud Silver 5g + IDR 75,000/g), In-Villa Hospitality & Wellness (max 10 pax), and 5-Corridor Door-to-Door Itinerary Builder.
- Aligned 100% with PT Natayana Bali Tours' JRP insurance policy and OTA supplier identity.

**Shared Retention & Zero-Commission Rules:**
- Coupon **`TRYBALI2026`** (20% off) and **Strict Vendor Masking** apply across both storefronts.
- Single pricing engine, single booking lifecycle, single fulfillment tracking.

### Gate 1 (V1.1, Q1 2027)

- Onboard Pillar 2 (Experiences & Transport) and Pillar 3 (In-Villa Hospitality) listings.
- Enable `TRYBALI2026` / Alumni Pass voucher mechanics.
- Activate Post-Booking Next-Day Upsells (Engine 1) and Alumni Pass flywheel (Engine 2).

### Gate 2 (V1.2.0, Q2 2027)

- Execute Sprint 1 (Multi-Pax Waiver — Pillar A).
- Execute Sprint 2 (WhatsApp Live Field Dispatch — Pillar B).
- Execute Sprint 3 (Zero-Commission Field Ambassador QR — Pillar C).
- Build `/itineraries` 5-Corridor Door-to-Door Bundle Builder (Engine 3).

### Gate 3 (V2.0, Q3 2027)

- Launch B2B Villa/Concierge Net-Rate Portal.
- Launch 1-Click Weather/River Slot Control.
- Enforce first-party traveler & insurance discipline.

### Dependency Chain

```
Gate 0 (V1.0 live on main)
  → Gate 1 (Pillar 2 + 3 listings, Alumni Pass, Next-Day Upsell)
    → Gate 2 (Pillars A/B/C + /itineraries)
      → Gate 3 (B2B Portal + Weather Control)
```

---

## 4. Master Blueprints Index

The following documents are the canonical blueprints for BaliWild's evolution. Every agent MUST read the relevant blueprint before starting work in its scope:

| Blueprint | Scope | Gate |
|---|---|---|
| `docs/BALIWILD_LONG_TERM_VISION.md` | This document — long-term vision, 5 growth engines, gate discipline | All |
| `docs/V1_2_EXPANSION_BLUEPRINT.md` | Pillars A/B/C: Multi-Pax Waiver, Live Field Dispatch, Zero-Commission Ambassador | Gate 2 |
| `docs/ITINERARY_BUILDER_BLUEPRINT.md` | 3-pillar product architecture + Smart 5-Corridor Itinerary Builder | Gate 1–2 |
| `AGENTS.md` | Top-priority working rules (this file wins over all others) | All |

---

## 5. Non-Negotiable Invariants Summary

| Invariant | Rule |
|---|---|
| Vendor masking | Zero subcontractor exposure on any customer-facing surface |
| Zero-commission | No referral fees, affiliate commissions, or payouts (§4.11) |
| Product guardrails | 9 adventure mega categories only; title validator enforced |
| Booking modes | Self Drive / Shared Transfer / Private Transfer — never separate SKUs |
| Pricing | IDR integers; USD display-only |
| Gate discipline | No schema migrations before V1.0 live on `main` |
| Worktree hygiene | Flat `D:\_Project\venture-bali\worktrees\<branch-short-name>` paths only |
| Insurance | Per-product `minAge`/`maxAge`, multi-pax waivers, PT Jasa Raharja Putera scope |

---

## 6. References

| Document | Relevance |
|---|---|
| `AGENTS.md` | Top-priority working rules |
| `docs/V1_2_EXPANSION_BLUEPRINT.md` | Pillars A/B/C (waiver, dispatch, ambassador) |
| `docs/ITINERARY_BUILDER_BLUEPRINT.md` | 3-pillar architecture + 5-corridor itinerary builder |
| `docs/TEAM_WORKING_AGREEMENT.md` | §4.11 zero-commission rule, single sources of truth |
| `docs/BUSINESS_BLUEPRINT.md` | §1.4 profit = operational margin |
| `docs/OPERATION_CONTRACT.md` | Vendor masking rules |
| `docs/BRAND_GUIDELINES.md` | Wordmark, palette, voice, claims |
| `docs/BOOKING_ARCHITECTURE.md` | Booking lifecycle, fulfillment modes |
| `docs/SAFETY_WAIVER.md` | Insurance, waivers, incident reporting |
| `docs/TECH_DECISION_LOG.md` | Stack, media architecture, security baseline |
| `docs/DEPLOYMENT_STRATEGY.md` | Vercel + Supabase, cron schedule |
| `docs/RUNBOOK_DEPLOY.md` | Deploy, seed, recovery procedure |
| `docs/SEO_TAXONOMY.md` | 9 adventure mega categories |
| `src/lib/taxonomy.ts` | Canonical category registry |
| `src/lib/titleValidator.ts` | Title validation logic |
| `src/lib/pricing.ts` | Server-authoritative pricing (`computeQuote`) |

---

## 7. Changelog

| Version | Date | Change |
|---|---|---|
| 1.0.0 | 2026-12-06 | Initial locked long-term vision — Founder & Owner official decision |
| 1.1.0 | 2026-12-07 | CTO alignment: `TRYBALI2026` canonical promo code, lean mobile-first/WhatsApp-first architecture (no native apps), accelerated Q1-Q3 2027 execution cadence |
| 1.2.0 | 2026-12-08 | Lock Single Operating Engine, Dual Storefront Architecture: PT Natayana Bali Tours (central engine), baliwild.com (Bali Adventures), tripbylocals.com (5-pillar platform), shared `TRYBALI2026` and vendor masking rules |