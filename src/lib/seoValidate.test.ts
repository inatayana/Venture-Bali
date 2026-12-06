import {
  validateSeoContent,
  keywordInFirst25,
  readingTimeMinutes,
  META_MIN_LENGTH,
  META_MAX_LENGTH,
} from './seoValidate';

const GOOD_TITLE = 'Ubud ATV Ride through Rice Terraces and Waterfalls';
const GOOD_META =
  'A practical guide to the Ubud ATV ride: route, duration, what to bring, safety and how to book a guided Bali adventure.';

function base(overrides: Partial<Parameters<typeof validateSeoContent>[0]> = {}) {
  return {
    title: GOOD_TITLE,
    primaryKeyword: 'Ubud ATV',
    slug: 'ubud-atv-ride',
    metaDescription: GOOD_META,
    category: 'ATV',
    content:
      'Ubud ATV is a guided ride through rice terraces and jungle. '.repeat(30),
    ...overrides,
  };
}

describe('keywordInFirst25', () => {
  it('accepts a keyword inside the first 25 characters', () => {
    expect(keywordInFirst25(GOOD_TITLE, 'Ubud ATV')).toBe(true);
  });

  it('rejects a keyword that only appears later', () => {
    expect(keywordInFirst25(GOOD_TITLE, 'Waterfalls')).toBe(false);
  });
});

describe('readingTimeMinutes', () => {
  it('is at least one minute', () => {
    expect(readingTimeMinutes('')).toBe(1);
  });

  it('scales with word count', () => {
    const content = 'word '.repeat(400);
    expect(readingTimeMinutes(content)).toBe(2);
  });
});

describe('validateSeoContent', () => {
  it('passes a complete, compliant draft', () => {
    const result = validateSeoContent(base());
    expect(result.errors).toEqual([]);
    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.keywordInFirst25).toBe(true);
  });

  it('flags a title that violates the constitution', () => {
    const result = validateSeoContent(base({ title: 'Cheap ATV' }));
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
  });

  it('flags a meta description outside the length window', () => {
    const short = validateSeoContent(base({ metaDescription: 'Too short.' }));
    expect(short.warnings.join(' ')).toMatch(/Meta description should be/);
    expect(short.checks.find((c) => c.field === 'metaDescription.length')?.ok).toBe(false);
    expect(META_MIN_LENGTH).toBeLessThan(META_MAX_LENGTH);
  });

  it('rejects a non-taxonomy category', () => {
    const result = validateSeoContent(base({ category: 'Hotels' }));
    expect(result.errors.join(' ')).toMatch(/9 adventure mega categories/);
  });

  it('rejects emoji in the body', () => {
    const result = validateSeoContent(base({ content: `${'word '.repeat(80)}😀` }));
    expect(result.errors.join(' ')).toMatch(/emoji/i);
  });

  it('rejects the brand name in the title or body', () => {
    expect(validateSeoContent(base({ title: 'BaliWild ATV Ride in Ubud and Beyond' })).errors.join(' ')).toMatch(
      /brand name/i
    );
  });

  it('rejects an invalid slug', () => {
    const result = validateSeoContent(base({ slug: 'Ubud_ATV' }));
    expect(result.errors.join(' ')).toMatch(/Slug must be lowercase-hyphen/);
  });

  it('warns when a provided source URL is not absolute http(s)', () => {
    const result = validateSeoContent(base({ sourceUrls: ['not-a-url'] }));
    expect(result.warnings.join(' ')).toMatch(/absolute http\(s\) URL/);
  });
});