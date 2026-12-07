import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isDatabaseConfigured, prisma } from '@/lib/prisma';
import { mockExperiences } from '@/data/mockExperiences';
import { mockPickupZones, mockVehicleClasses } from '@/data/mockExperiences';
import {
  toVentureItem,
  ventureWithRelations,
} from '@/lib/ventureMapper';
import {
  generateVentureMetadata,
  generateVentureStructuredData,
  getBaseUrl,
} from '@/lib/seo';
import { ExperienceDetailClient } from './ExperienceDetailClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMonthlyGuestCounts } from '@/lib/ventureService';
import { getRelatedAdventures } from '@/lib/relatedAdventures';
import type { PickupZone, VehicleClass, VentureItem } from '@/types/venture';

interface PageProps {
  params: Promise<{ id: string; slug: string }>;
}

interface BookingOptions {
  zones: PickupZone[];
  vehicleClasses: VehicleClass[];
}

async function getExperience(id: string, slug: string): Promise<VentureItem | null> {
  // Offline/demo worktrees have no DATABASE_URL — use the catalogue directly
  // instead of letting Prisma throw an initialization error on every request.
  if (!isDatabaseConfigured()) {
    return mockExperiences.find((v) => v.id === id || v.slug === slug) ?? null;
  }

  try {
    const venture = await prisma.venture.findFirst({
      where: {
        OR: [{ id }, { slug }],
        isAvailable: true, // Only show available products on public pages
      },
      include: ventureWithRelations(),
    });
    return venture ? toVentureItem(venture) : null;
  } catch (error) {
    console.error('Prisma query failed, falling back to mock data:', error);
    return mockExperiences.find((v) => v.id === id || v.slug === slug) ?? null;
  }
}

/**
 * Pickup zones and vehicle classes come from the database now.
 * The widget used to ship mock zone ids ("zone-1") that the booking service
 * rejected, which broke every transfer booking.
 */
async function getBookingOptions(): Promise<BookingOptions> {
  if (!isDatabaseConfigured()) {
    return { zones: mockPickupZones, vehicleClasses: mockVehicleClasses };
  }

  try {
    const [zones, vehicleClasses] = await Promise.all([
      prisma.pickupZone.findMany({
        where: { isActive: true },
        orderBy: { areaType: 'asc' },
      }),
      prisma.vehicleClass.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    return {
      zones: zones.length > 0 ? zones : mockPickupZones,
      vehicleClasses:
        vehicleClasses.length > 0
          ? vehicleClasses.map((item) => ({ ...item, description: item.description ?? undefined }))
          : mockVehicleClasses,
    };
  } catch (error) {
    console.error('Could not load pickup options, falling back to mock data:', error);
    return { zones: mockPickupZones, vehicleClasses: mockVehicleClasses };
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id, slug } = await params;
  const venture = await getExperience(id, slug);

  if (!venture) {
    return {
      title: 'Experience Not Found | BaliWild',
      description: 'The requested experience could not be found.',
    };
  }

  return generateVentureMetadata({ venture, baseUrl: getBaseUrl() });
}

export default async function ExperienceDetailPage({ params }: PageProps) {
  const { id, slug } = await params;
  const [venture, bookingOptions] = await Promise.all([
    getExperience(id, slug),
    getBookingOptions(),
  ]);

  if (!venture) {
    notFound();
  }

  const [monthlyGuests, related] = await Promise.all([
    getMonthlyGuestCounts(),
    getRelatedAdventures(venture),
  ]);

  const structuredData = generateVentureStructuredData({
    venture,
    baseUrl: getBaseUrl(),
  });

  return (
    <>
      <JsonLd data={structuredData} />
      <ExperienceDetailClient
        venture={{ ...venture, bookedThisMonth: monthlyGuests.get(venture.id) ?? 0 }}
        zones={bookingOptions.zones}
        vehicleClasses={bookingOptions.vehicleClasses}
        related={related}
      />
    </>
  );
}
