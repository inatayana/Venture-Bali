/**
 * BaliWild — Local impact pillars (single source of truth)
 * ---------------------------------------------------------
 * Shared by the About page and /why-book-direct so the promise never drifts.
 *
 * Copy follows BRAND_GUIDELINES §5.1: concrete, verifiable, no absolutes,
 * no invented numbers and no "no middleman at all" claim (BaliWild keeps an
 * operational margin — the point is that no FOREIGN OTA commission is taken).
 */

export type LocalImpactIcon = 'users' | 'shield-check' | 'leaf';

export interface LocalImpactPillar {
  id: 'livelihoods' | 'safety' | 'tri-hita-karana';
  icon: LocalImpactIcon;
  title: string;
  body: string;
}

export const LOCAL_IMPACT_PILLARS: readonly LocalImpactPillar[] = [
  {
    id: 'livelihoods',
    icon: 'users',
    title: 'Direct Local Livelihoods',
    body: 'River guides, ATV instructors and Balinese drivers are paid fairly under direct contracts with BaliWild — without a commission cut to foreign intermediaries.',
  },
  {
    id: 'safety',
    icon: 'shield-check',
    title: 'Safety & Gear Reinvestment',
    body: 'Direct bookings help fund helmets, life jackets, fleet maintenance, participant insurance and a Digital Waiver before every activity. Guest safety is the honour of a Balinese host.',
  },
  {
    id: 'tri-hita-karana',
    icon: 'leaf',
    title: 'Tri Hita Karana Commitment',
    body: 'Guided by Tri Hita Karana, we help keep the Pakerisan and Ayung river corridors clean, protect village trails, and respect the traditions of the local banjar communities we work with.',
  },
] as const;
