import Image from 'next/image';
import { CATEGORY_REGISTRY, type MegaCategorySlug } from '@/lib/taxonomy';

/** Real field-photo cover per category (4:3 WebP crops, no baked-in text). */
const CATEGORY_COVERS: Readonly<Record<MegaCategorySlug, string>> = {
  atv: '/images/experiences/atv-cover.webp',
  rafting: '/images/experiences/rafting-cover.webp',
  tubing: '/images/experiences/tubing-cover.webp',
  cycling: '/images/experiences/cycling-cover.webp',
  trekking: '/images/experiences/trekking-cover.webp',
  'water-sports': '/images/experiences/water-sports-cover.webp',
  snorkeling: '/images/experiences/snorkeling-cover.webp',
  extreme: '/images/experiences/canyoning-cover.webp',
  combo: '/images/experiences/combo-cover.webp',
};

/**
 * The single visual "moment" above the catalogue when a category is selected.
 * Uses the SEO description already owned by the taxonomy registry, so the
 * category page gained editorial content without inventing any claims.
 */
export function CategoryMomentBanner({ slug }: { slug: MegaCategorySlug }) {
  const category = CATEGORY_REGISTRY.find((entry) => entry.slug === slug);
  if (!category) return null;

  return (
    <div className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-6 md:mt-6 lg:px-10">
      <section
        className="relative h-[200px] overflow-hidden rounded-2xl md:h-[220px]"
        aria-label={`${category.short} adventures in Bali`}
      >
        <Image
          src={CATEGORY_COVERS[slug]}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10"
          aria-hidden="true"
        />
        <div className="relative flex h-full max-w-3xl flex-col justify-center px-6 md:px-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
            Bali adventures
          </p>
          <h2 className="mt-1 font-heading text-3xl font-bold uppercase leading-none tracking-tight text-white sm:text-4xl">
            {category.short} in <span className="text-brand">Bali</span>
          </h2>
          <p className="mt-2 line-clamp-2 text-sm text-white/85 sm:text-base">
            {category.description}
          </p>
        </div>
      </section>
    </div>
  );
}
