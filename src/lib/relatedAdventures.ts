/**
 * Smart related-adventure ranking for the PDP bottom rail.
 *
 * Priority: same area/route corridor → same adventure category →
 * top-rated active experiences. Results are de-duplicated by venture id and
 * capped at six (two desktop slides of three). The DB path degrades to the
 * offline catalogue so the PDP never loses the cross-sell section when the
 * database is unavailable. If the catalogue has fewer than six other active
 * adventures, the ranking simply returns what exists — no padding or repeats.
 */

import { mockExperiences } from '@/data/mockExperiences';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import type { VentureItem } from '@/types/venture';

export const RELATED_LIMIT = 6;

/** Desa-level area names that share a route corridor are treated as one area. */
const CORRIDORS: Record<string, string> = {
  ubud: 'ubud',
  gianyar: 'ubud',
  tampaksiring: 'ubud',
  'nusa dua': 'nusa-dua',
  uluwatu: 'nusa-dua',
  jimbaran: 'nusa-dua',
  sanur: 'sanur',
  serangan: 'sanur',
  kuta: 'kuta',
  seminyak: 'kuta',
  canggu: 'kuta',
  batur: 'kintamani',
  kintamani: 'kintamani',
};

export function locationCorridor(location: string | null | undefined): string {
  const key = (location ?? '').trim().toLowerCase();
  return CORRIDORS[key] ?? key;
}

export function rankRelatedAdventures(
  current: VentureItem,
  candidates: readonly VentureItem[],
  limit = RELATED_LIMIT
): VentureItem[] {
  const currentLocation = (current.location ?? '').trim().toLowerCase();
  const currentCorridor = locationCorridor(current.location);
  const seen = new Set<string>([current.id]);

  const ranked = candidates
    .filter((item) => item.isAvailable && !seen.has(item.id))
    .map((item) => {
      const exactArea = Boolean(currentLocation) && item.location?.trim().toLowerCase() === currentLocation;
      const sameCorridor = Boolean(currentCorridor) && locationCorridor(item.location) === currentCorridor;
      return {
        item,
        areaScore: exactArea ? 2 : sameCorridor ? 1 : 0,
        categoryScore: item.category === current.category ? 1 : 0,
      };
    })
    .sort(
      (a, b) =>
        b.areaScore - a.areaScore ||
        b.categoryScore - a.categoryScore ||
        b.item.rating - a.item.rating ||
        b.item.reviewCount - a.item.reviewCount ||
        a.item.title.localeCompare(b.item.title)
    );

  const result: VentureItem[] = [];
  for (const { item } of ranked) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

export async function getRelatedAdventures(
  current: VentureItem,
  limit = RELATED_LIMIT
): Promise<VentureItem[]> {
  if (!isDatabaseConfigured()) {
    return rankRelatedAdventures(current, mockExperiences, limit);
  }

  try {
    const rows = await prisma.venture.findMany({
      where: { id: { not: current.id } },
      include: ventureWithRelations(),
    });
    const active = rows.map(toVentureItem).filter((item) => item.isAvailable);
    const ranked = rankRelatedAdventures(current, active, limit);
    if (ranked.length > 0) return ranked;
  } catch (error) {
    console.error('Could not load related adventures:', error);
  }

  return rankRelatedAdventures(current, mockExperiences, limit);
}
