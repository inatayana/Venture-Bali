import {
  generateArticleStructuredData,
  generateCategoryStructuredData,
  generateVentureMetadata,
  generateVentureStructuredData,
  generateWebsiteStructuredData,
} from './seo';
import { BRAND_PROVIDER_NAME } from './brand';
import { resolveCategory } from './taxonomy';
import type { VentureItem } from '@/types/venture';

const NOW = new Date('2026-11-01T00:00:00.000Z');

function makeVenture(overrides: Partial<VentureItem> = {}): VentureItem {
  return {
    id: 'venture-1',
    slug: 'ubud-river-tubing',
    tenantId: 'tenant-1',
    title: 'Ubud River Tubing Adventure with Lunch',
    hook3Sec: 'A calm river and a big day out.',
    description: 'A gentle river tubing adventure near Ubud with lunch and hotel pickup.',
    longDescription: 'Long description',
    duration: '4 hrs',
    durationHours: 4,
    priceIdr: 450_000,
    minParticipants: 1,
    maxParticipants: 10,
    reviewCount: 2,
    rating: 4.5,
    reviewList: [
      {
        id: 'r1',
        rating: 5,
        comment: 'Amazing trip',
        author: 'Nicholas',
        location: 'Woodbridge Township, NJ',
        isVerified: true,
        createdAt: NOW,
      },
      {
        id: 'r2',
        rating: 4,
        comment: 'Great guides',
        author: 'Anna',
        isVerified: true,
        createdAt: NOW,
      },
    ],
    isAvailable: true,
    location: 'Ubud, Gianyar',
    highlights: ['River tubing'],
    inclusions: ['Guide'],
    exclusions: ['Personal expenses'],
    itinerary: [],
    essentialInfo: { perfectFor: [], whatToBring: [], knowBeforeYouGo: [] },
    faqs: [{ question: 'What should I bring?', answer: 'Reef shoes and a dry bag.' }],
    languages: ['English'],
    category: 'Tubing',
    difficulty: 'EASY',
    imageUrl: '/images/tubing.svg',
    gallery: ['/images/tubing-2.svg'],
    variants: [],
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  } as VentureItem;
}

describe('generateVentureMetadata', () => {
  it('keeps the meta title under 60 characters and description under 155', () => {
    const metadata = generateVentureMetadata({
      venture: makeVenture(),
      baseUrl: 'https://baliwild.com',
    });

    expect(String(metadata.title).length).toBeLessThanOrEqual(60);
    expect(String(metadata.description).length).toBeLessThanOrEqual(155);
  });

  it('falls back to the product title when the brand suffix would overflow', () => {
    const metadata = generateVentureMetadata({
      venture: makeVenture({ title: 'A'.repeat(55) }),
      baseUrl: 'https://baliwild.com',
    });

    expect(metadata.title).toBe('A'.repeat(55));
  });
});

describe('generateVentureStructuredData', () => {
  const data = generateVentureStructuredData({
    venture: makeVenture(),
    baseUrl: 'https://baliwild.com',
  }) as { '@graph': Array<Record<string, unknown>> };

  it('emits Product, TouristAttraction, BreadcrumbList and FAQPage', () => {
    const types = data['@graph'].map((node) => node['@type']);
    expect(types).toEqual(
      expect.arrayContaining(['Product', 'TouristAttraction', 'BreadcrumbList', 'FAQPage'])
    );
  });

  it('includes real reviews, aggregate rating and every gallery image', () => {
    const product = data['@graph'].find((node) => node['@type'] === 'Product') as Record<
      string,
      unknown
    >;
    const reviews = product.review as Array<Record<string, unknown>>;

    expect(product.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
    expect(reviews).toHaveLength(2);
    expect((reviews[0].author as { name: string }).name).toBe('Nicholas');
    expect(product.image).toEqual([
      'https://baliwild.com/images/tubing.svg',
      'https://baliwild.com/images/tubing-2.svg',
    ]);
  });

  it('includes provider (PT Natayana Bali Tours) and areaServed (Bali, Indonesia)', () => {
    const product = data['@graph'].find((node) => node['@type'] === 'Product') as Record<
      string,
      unknown
    >;

    expect(product.provider).toMatchObject({
      '@type': 'Organization',
      name: BRAND_PROVIDER_NAME,
    });
    expect(product.areaServed).toMatchObject({
      '@type': 'Place',
      name: 'Bali, Indonesia',
    });
  });

  it('includes Offers with accurate starting price, currency and availability', () => {
    const product = data['@graph'].find((node) => node['@type'] === 'Product') as Record<
      string,
      unknown
    >;

    const offers = product.offers as {
      price: number;
      priceCurrency: string;
      availability: string;
      url: string;
    };
    expect(offers.price).toBe(450_000);
    expect(offers.priceCurrency).toBe('IDR');
    expect(offers.availability).toBe('https://schema.org/InStock');
    expect(offers.url).toBe('https://baliwild.com/experiences/venture-1/ubud-river-tubing');
  });

  it('marks sold-out products and omits ratings when there are no reviews', () => {
    const empty = generateVentureStructuredData({
      venture: makeVenture({ isAvailable: false, reviewCount: 0, reviewList: [] }),
      baseUrl: 'https://baliwild.com',
    }) as { '@graph': Array<Record<string, unknown>> };
    const product = empty['@graph'].find((node) => node['@type'] === 'Product') as Record<
      string,
      unknown
    >;

    expect((product.offers as { availability: string }).availability).toBe(
      'https://schema.org/SoldOut'
    );
    expect(product.aggregateRating).toBeUndefined();
    expect(product.review).toBeUndefined();
  });

  it('puts the category between home and product in the breadcrumb', () => {
    const breadcrumbs = data['@graph'].find(
      (node) => node['@type'] === 'BreadcrumbList'
    ) as { itemListElement: Array<{ position: number; name: string; item: string }> };

    expect(breadcrumbs.itemListElement.map((item) => item.name)).toEqual([
      'Home',
      'River Tubing',
      'Ubud River Tubing Adventure with Lunch',
    ]);
    expect(breadcrumbs.itemListElement[1].item).toBe(
      'https://baliwild.com/activities/tubing'
    );
  });
});

describe('generateWebsiteStructuredData', () => {
  it('links the organization, website search and travel agency', () => {
    const data = generateWebsiteStructuredData('https://baliwild.com') as {
      '@graph': Array<Record<string, unknown>>;
    };

    expect(data['@graph'].map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'TravelAgency',
    ]);
    expect(data['@graph'][0].sameAs).toEqual(
      expect.arrayContaining(['https://www.instagram.com/baliwildadventures/'])
    );
    expect(
      (data['@graph'][1].potentialAction as { target: { urlTemplate: string } }).target
        .urlTemplate
    ).toBe('https://baliwild.com/?q={search_term_string}');
  });
});

describe('generateArticleStructuredData', () => {
  it('emits a BlogPosting with an editorial author and breadcrumbs', () => {
    const data = generateArticleStructuredData(
      {
        slug: 'bali-rafting-guide',
        title: 'Bali Rafting Guide',
        description: 'What to expect on the Ayung River.',
        publishedAt: NOW,
        updatedAt: NOW,
        keywords: ['bali rafting'],
        tags: ['Rafting'],
      },
      'https://baliwild.com'
    ) as { '@graph': Array<Record<string, unknown>> };

    const article = data['@graph'][0];
    expect(article['@type']).toBe('BlogPosting');
    expect(article.author).toMatchObject({ '@type': 'Organization' });
    expect(article.mainEntityOfPage).toMatchObject({
      '@id': 'https://baliwild.com/blog/bali-rafting-guide',
    });
    expect(data['@graph'][1]['@type']).toBe('BreadcrumbList');
  });

  it('adds image, inLanguage and a FAQPage when provided', () => {
    const data = generateArticleStructuredData(
      {
        slug: 'ubud-atv-guide',
        title: 'Ubud ATV Guide',
        description: 'How the Ubud ATV ride works.',
        publishedAt: NOW,
        updatedAt: NOW,
        keywords: ['ubud atv'],
        tags: ['ATV'],
        image: '/images/og/ubud-atv.jpg',
        lang: 'id',
        faq: [{ question: 'Is it safe?', answer: 'Yes, with a guide.' }],
      },
      'https://baliwild.com'
    ) as { '@graph': Array<Record<string, unknown>> };

    const article = data['@graph'][0];
    expect(article.image).toBe('https://baliwild.com/images/og/ubud-atv.jpg');
    expect(article.inLanguage).toBe('id');
    const faq = data['@graph'].find((node) => node['@type'] === 'FAQPage');
    expect(faq).toBeDefined();
  });
});

describe('generateCategoryStructuredData', () => {
  it('emits the real item count and canonical product URLs', () => {
    const category = resolveCategory('tubing');
    const data = generateCategoryStructuredData(category, 'https://baliwild.com', [
      {
        name: 'Ubud River Tubing Adventure with Lunch',
        url: 'https://baliwild.com/experiences/venture-1/ubud-river-tubing',
      },
    ]) as { numberOfItems: number; itemListElement: Array<{ position: number; url: string }> };

    expect(data.numberOfItems).toBe(1);
    expect(data.itemListElement[0]).toMatchObject({
      position: 1,
      url: 'https://baliwild.com/experiences/venture-1/ubud-river-tubing',
    });
  });

  it('reports zero items for an unknown category', () => {
    const data = generateCategoryStructuredData(null, 'https://baliwild.com') as {
      numberOfItems?: number;
    };
    expect(data.numberOfItems).toBeUndefined();
  });
});
