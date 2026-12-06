# BaliWild — Itinerary Builder Blueprint

> **Status:** Blueprint. **V1.0 = launch scope (frozen).** Promo/yield hooks are `V1.1+` and docs-only.

## 1. Purpose
A guided itinerary builder that turns a traveler's dates, group size, and interests into a bookable day-by-day plan across BaliWild adventures (ATV, rafting, tubing, trekking, snorkeling, etc.).

## 2. Core Inputs
- Travel dates + flexibility
- Group size (pax) + ages
- Pickup area (Ubud, Canggu/Seminyak, Sanur, Nusa Dua/Jimbaran)
- Interests / activity categories
- Pace (relaxed / balanced / packed)

## 3. Output
- Day-by-day plan with bookable experiences, transfers, and timing
- One-tap hand-off to `/experiences/[id]/[slug]` for checkout
- Shareable summary + WhatsApp concierge link

## 4. Promo & Yield Hooks (`V1.1+` — DEFER)
The builder will surface eligible, **non-stacking** discounts using the shared promo engine (see `docs/BALIWILD_LONG_TERM_VISION.md` §2):
- **Early-Bird (`ADVANCE_PURCHASE`):** 10% for ≥14 days ahead.
- **Group Volume (`VOLUME`):** tiered 2–6 / 10–20 pax, capped by guide/vehicle ratio; perks-first.
- **Off-Peak (`OFFPEAK`):** low-demand weekday/morning slots; ≤30 days/offer, ≤180 days/year.
- **Guardrail:** single best discount above the net-margin floor; **≤20–25%** ceiling.

> Do **not** implement these rules in code before V1.0 ships to `main`.