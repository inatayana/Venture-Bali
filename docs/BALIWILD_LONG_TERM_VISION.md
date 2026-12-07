# BaliWild — Long-Term Vision

> **Status:** Living document. **V1.0 = launch scope (frozen).** Anything below marked `V1.1+` is **docs-only** and must NOT be implemented in code before V1.0 ships to `main`.

## 1. Guiding Principles
- **Local-first, margin-safe:** every discount preserves the PT Natayana Bali Tours operational buffer.
- **No fake scarcity / no overpromising:** grounded, verifiable offers only.
- **Single source of truth:** pricing & promos live in `src/lib/pricing.ts` + the `Coupon` model; never hardcode discounts in components.

## 2. Promo & Yield Management Architecture (`V1.1+` — DEFER CODE)

### 2.1 Non-Stacking Policy (locked)
- Coupons and automatic promo rules **never stack**.
- At checkout, evaluate all eligible discounts and apply the **single best** one, but only if it stays **above the net-margin floor**.
- **Max discount ceiling: 20–25%** (preserves the operational buffer). Any rule that would exceed the floor is rejected.

### 2.2 Phased Rollout (`V1.1+`)
1. **Early-Bird — `ADVANCE_PURCHASE`**
   - `10%` off for bookings made **≥ 14 days** in advance.
   - Reference: Booking.com *Early Booker* (≥30 days), Expedia *Book Early & Save* (up to 20%).
2. **Group Volume — `VOLUME` / `PriceTier` + Perks**
   - Tiered group savings (`2–6 pax`, `10–20 pax`) **capped by guide/vehicle ratio** (a bigger group can require a second guide/vehicle → cost step).
   - **Prefer high-margin perks** over deep % cuts: free photo package, or **1 free ticket per 10 paid pax**.
   - Reference: Viator private per-group pricing, Klook vehicle tiers.
5. **Off-Peak Yield Management — `OFFPEAK`**
   - Targeted low-demand weekday/morning slots (e.g., **Mondays 08:00–09:00**).
   - **Duration hygiene (Viator-style):** ≤ **30 days** per promotional offer, ≤ **180 days/year** per product.
   - Reference: Viator *Special Offers* (min 5%, max 30 days, 180/year), Expedia cheapest-day data.

### 2.3 Evaluation Model (future)
- A generic `PromoRule { type: COUPON | ADVANCE_PURCHASE | OFFPEAK | VOLUME, ... }` evaluated in `pricing.ts` under the non-stacking + margin-floor policy.
- **No DB migration required for V1.0** — the existing `Coupon` model + `COUPONS` seed already cover the launch coupon (`TRYBALI2026`, 20%, 6–31 Dec 2026).

### 2.4 Live Coupon Ops
- Use `npm run coupon:sync` (`scripts/update-coupon.mjs`) to idempotently sync `TRYBALI2026` (prints BEFORE → AFTER, preserves `usedCount`).