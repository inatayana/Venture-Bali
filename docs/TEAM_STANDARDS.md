# BaliWild — Team Standards (Locked)

> **Status:** NON-NEGOTIABLE. Enforce in every PR/sprint.

## 1. Mobile App Shell (`< md` / 390px)
- **Top:** one sticky `MobileTopHeader` (`sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border`).
  - Row 1: `<BaliWildLogo size="sm" />` + ONE search pill (opens the full-screen search overlay) + `Filters` icon (active-count badge) + guest burger.
  - Row 2 (discovery/catalog `/`, `/explore`, `/experiences`): horizontal monochrome category strip starting with `All`.
  - **Never** render a second/duplicate search bar below the header. Region sliders, titles and cards always render **below** the header.
- **Bottom:** permanent opaque `MobileBottomNav` (`fixed bottom-0 inset-x-0 z-50 h-16 bg-background border-t border-border pb-[env(safe-area-inset-bottom)]`).
  - Every mobile page container includes `pb-28` so cards never bleed under the bar.
  - Floating chat trigger sits at `bottom-[136px] right-4 h-11 w-11` (above nav + PWA banner); the PWA `Install BaliWild` banner sits at `bottom-[72px] inset-x-4 z-40` with a dismiss `×`.

## 2. Brand & Dual-Theme Lock
- One `<BaliWildLogo />` everywhere (no hardcoded/SVG logos).
  - Light: `BALI` `#111827` + `WILD` `#FFFFFF` on `#FACC15`.
  - Dark / dark footer: `BALI` `#FFFFFF` + `WILD` `#0F1115` on `#FACC15`.
- Tokens — Light: bg `#FFFFFF`, card `#FFFFFF`, fg `#111827`, muted-fg `#4B5563`, border `#E5E7EB`.
  Dark: bg `#0F1115`, card `#181B20`, fg `#F9FAFB`, muted-fg `#D1D5DB`, border `#2E3440`.

## 3. Product Cards & Media
- One `VentureCard`, max **4-column** desktop (`lg:grid-cols-4 gap-6`), full-width on mobile.
- Real, activity-matched photography only (operator uploads win; verified `/public/images/*.jpg` fallbacks). Zero SVG/demo placeholders.
- Rating row **omitted** when `reviewCount === 0` (no `☆ ★ New`). Single-baseline IDR/USD price row.
- Mobile thumbnails: only the wishlist heart; highlight tags render as an eyebrow above the title.

## 5. Unified `<VentureCard />` (2-variant lock)
- ONE component: `src/components/ui/VentureCard.tsx` (legacy `VentureListCard` deprecated).
- `variant="compact"` — mobile-only horizontal split (gallery `120×128` left + details right). Used on Home (`/`) under “Explore All Guided Adventures”, Wishlists, Recently Viewed. Heart-only on the thumbnail; highlight label as an eyebrow above the title; rating line only when `reviewCount > 0`.
- `variant="immersive"` — `4:3` photo on top + full details. Used on `/experiences`, `/explore`, and every desktop grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`) across `/`, `/explore`, `/experiences`, `/activities/[category]`, `/blog`.
- Surfaces: Light `bg-[#FFFFFF] border-[#E5E7EB]`; Dark `bg-[#181B20] border-[#2E3440]`; trust chips emerald dual-theme.

## 4. Definition of Done
- `npm run typecheck` and `npm run lint` → **0 errors**.
- Relevant Jest suites pass.
- Verified on mobile (390px) and desktop (1440px) in Light and Dark.