import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { VariantOperationsEditor } from '@/components/admin/VariantOperationsEditor';
import { VariantPackageEditor } from '@/components/admin/VariantPackageEditor';

export const dynamic = 'force-dynamic';

interface AdminVentureDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; saved?: string }>;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : [];
}

export default async function AdminVentureDetailPage({
  params,
  searchParams,
}: AdminVentureDetailPageProps) {
  const { id } = await params;
  const flags = await searchParams;
  const [venture, zones] = await Promise.all([
    prisma.venture.findUnique({
      where: { id },
      include: {
        variants: {
          orderBy: { sortOrder: 'asc' },
          include: {
            slotTimes: { orderBy: { time: 'asc' } },
            addons: { orderBy: { name: 'asc' } },
            priceTiers: { orderBy: { minPax: 'asc' } },
            pickupZone: { select: { name: true } },
            _count: { select: { bookings: true } },
          },
        },
      },
    }),
    prisma.pickupZone.findMany({
      where: { isActive: true },
      orderBy: { areaType: 'asc' },
      select: {
        id: true,
        name: true,
        surchargeIdr: true,
        surchargePerPaxIdr: true,
        isCustomQuote: true,
      },
    }),
  ]);

  if (!venture) notFound();

  // Product photos a variant cover may reuse (main cover first, no duplicates).
  const productPhotos = Array.from(
    new Set([venture.imageUrl, ...asStringArray(venture.gallery)]),
  );

  return (
    <div className="space-y-5">
      <Link href="/admin/ventures" className="text-sm text-primary hover:underline">
        ← Ventures
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">{venture.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {venture.category} · {venture.duration} · {venture.variants.length} packages ·{' '}
            {venture.variants.reduce((sum: number, variant: { _count: { bookings: number } }) => sum + variant._count.bookings, 0)} bookings
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/experiences/${venture.id}/${venture.slug}`}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            View public
          </Link>
          <Link
            href={`/admin/ventures/${venture.id}/edit`}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Edit product
          </Link>
          <VariantPackageEditor ventureId={venture.id} zones={zones} photos={productPhotos} />
        </div>
      </header>

      {flags.created === '1' && (
        <div className="rounded-xl border border-green-200 bg-green-100 px-4 py-3 text-sm text-green-800 dark:border-green-900/30 dark:bg-green-900/30 dark:text-green-400">
          Product created. Add its first package below so it can be booked.
        </div>
      )}
      {flags.saved === '1' && (
        <div className="rounded-xl border border-green-200 bg-green-100 px-4 py-3 text-sm text-green-800 dark:border-green-900/30 dark:bg-green-900/30 dark:text-green-400">
          Product details saved.
        </div>
      )}

      <div className="space-y-4">
        {venture.variants.map((variant) => {
          const variantProp = {
            id: variant.id,
            title: variant.title,
            fulfillmentMode: variant.fulfillmentMode as 'SELF_DRIVE' | 'SHARED_TRANSFER' | 'PRIVATE_TRANSFER',
            pickupZoneName: variant.pickupZone?.name ?? null,
            blackoutDates: asStringArray(variant.blackoutDates),
            addons: variant.addons.map((addon) => ({
              id: addon.id,
              name: addon.name,
              price: addon.price,
              requiresTransfer: addon.requiresTransfer,
              isCombo: addon.isCombo,
            })),
            slotTimes: variant.slotTimes.map((slot) => ({
              id: slot.id,
              time: slot.time,
              maxCapacity: slot.maxCapacity,
              currentBookings: slot.currentBookings,
              isAvailable: slot.isAvailable,
              cutoffHours: slot.cutoffHours ?? null,
            })),
          };
          return (
            <VariantOperationsEditor
              key={variant.id}
              variant={variantProp}
              headerAction={
                <VariantPackageEditor
                  ventureId={venture.id}
                  zones={zones}
                  photos={productPhotos}
                  variant={{
                    id: variant.id,
                    title: variant.title,
                    shortDescription: variant.shortDescription,
                    fulfillmentMode: variant.fulfillmentMode,
                    pickupZoneId: variant.pickupZoneId,
                    duration: variant.duration ?? '',
                    badge: variant.badge,
                    transportBadge: variant.transportBadge,
                    minimumSpendIdr: variant.minimumSpendIdr,
                    promoPriceIdr: variant.promoPriceIdr,
                    promoLabel: variant.promoLabel,
                    promoStartsAt: variant.promoStartsAt?.toISOString() ?? null,
                    promoEndsAt: variant.promoEndsAt?.toISOString() ?? null,
                    infantEnabled: variant.infantEnabled,
                    sortOrder: variant.sortOrder,
                    imageUrl: variant.imageUrl,
                    inclusions: asStringArray(variant.inclusions),
                    exclusions: asStringArray(variant.exclusions),
                    priceTiers: variant.priceTiers.map((tier) => ({
                      minPax: tier.minPax,
                      maxPax: tier.maxPax,
                      pricePerPax: tier.pricePerPax,
                    })),
                    bookingCount: variant._count.bookings,
                  }}
                />
              }
            />
          );
        })}
      </div>
    </div>
  );
}
