import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { toVentureItem, ventureWithRelations } from '@/lib/ventureMapper';
import { formatPrice } from '@/lib/i18n';
import { mockExperiences } from '@/data/mockExperiences';
import { ExportVenturesButton } from '@/components/admin/ExportVenturesButton';

export const dynamic = 'force-dynamic';

/** Row shape with the relations toVentureItem needs. */
type AdminVentureRow = Prisma.VentureGetPayload<{
  include: ReturnType<typeof ventureWithRelations>;
}>;

export default async function AdminVenturesPage() {
  let rows: AdminVentureRow[] = [];

  try {
    rows = await prisma.venture.findMany({
      include: ventureWithRelations(),
      orderBy: [{ category: 'asc' }, { title: 'asc' }],
    });
  } catch (error) {
    console.warn('Database unavailable for admin ventures, using mock data:', error);
  }

  const ventures = rows.length > 0 ? rows.map(toVentureItem) : mockExperiences;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Ventures</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {ventures.length} products in the catalogue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportVenturesButton />
          <Link
            href="/admin/content"
            className="inline-flex min-h-[44px] items-center text-sm text-primary hover:underline"
          >
            Generate content
          </Link>
          <Link
            href="/admin/ventures/new"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            + New product
          </Link>
        </div>
      </header>

      {ventures.length === 0 ? (
        <div className="bg-card rounded-xl shadow-sm border border-border p-10 text-center">
          <p className="text-muted-foreground">No ventures in the catalogue yet.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Run <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">npm run db:seed</code>{' '}
            to load the demo catalogue.
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border bg-muted/50">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Variants</th>
                  <th className="px-4 py-3 font-medium">From</th>
                  <th className="px-4 py-3 font-medium">Max pax</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {ventures.map((venture) => (
                  <tr key={venture.id} className="border-b border-border/50 last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{venture.title}</p>
                      <p className="text-xs text-muted-foreground font-mono">{venture.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      {venture.isAvailable ? (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                          Archived
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{venture.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {venture.variants.map((v) => v.title).join(', ')}
                    </td>
                    <td className="px-4 py-3 text-foreground tabular-nums">
                      {formatPrice(venture.priceIdr)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">
                      {venture.maxParticipants}
                    </td>
                    <td className="px-4 py-3 text-foreground tabular-nums">
                      {venture.rating.toFixed(1)}
                      <span className="text-muted-foreground"> ({venture.reviewCount})</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/ventures/${venture.id}/edit`}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/admin/ventures/${venture.id}`}
                          className="text-primary hover:underline text-xs font-medium"
                        >
                          Manage
                        </Link>
                        <Link
                          href={`/experiences/${venture.id}/${venture.slug}`}
                          className="text-muted-foreground hover:text-primary hover:underline text-xs"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
