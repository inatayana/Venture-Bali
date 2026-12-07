import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { mockExperiences } from '@/data/mockExperiences';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import { generateCSV } from '@/lib/csv';
import type { VentureItem } from '@/types/venture';

export const dynamic = 'force-dynamic';

const COLUMNS = [
  { key: 'slug', header: 'Slug' },
  { key: 'title', header: 'Title' },
  { key: 'category', header: 'Category' },
  { key: 'priceIdr', header: 'From price (IDR)' },
  { key: 'rating', header: 'Rating' },
  { key: 'isAvailable', header: 'Available' },
] as const;

export async function GET() {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  let items: VentureItem[];
  try {
    items = isDatabaseConfigured()
      ? (await prisma.venture.findMany({ include: ventureWithRelations() })).map(toVentureItem)
      : mockExperiences;
  } catch (error) {
    console.error('Venture export fell back to catalogue:', error);
    items = mockExperiences;
  }

  const csv = generateCSV(items, [...COLUMNS]);

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="baliwild-ventures.csv"',
    },
  });
}
