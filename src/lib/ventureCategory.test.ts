import { isKnownCategory, toCanonicalCategory } from './ventureCategory';

describe('ventureCategory', () => {
  it('keeps canonical short labels untouched', () => {
    expect(toCanonicalCategory('Cultural')).toBe('Cultural');
    expect(toCanonicalCategory('Wellness')).toBe('Wellness');
    expect(toCanonicalCategory('Transport')).toBe('Transport');
    expect(toCanonicalCategory('Tubing')).toBe('Tubing');
  });

  it('normalises canonical names to the stored short label', () => {
    expect(toCanonicalCategory('Cultural Experiences')).toBe('Cultural');
    expect(toCanonicalCategory('Wellness & Spa')).toBe('Wellness');
    expect(toCanonicalCategory('Private Transport')).toBe('Transport');
  });

  it('normalises aliases to the stored short label', () => {
    // Regression: the night market tour was seeded as "Culinary", an alias of
    // Cultural, so it never showed up under /activities/cultural.
    expect(toCanonicalCategory('Culinary')).toBe('Cultural');
    expect(toCanonicalCategory('airport transfer')).toBe('Transport');
    expect(toCanonicalCategory('massage')).toBe('Wellness');
  });

  it('leaves unknown tokens unchanged so validation can reject them', () => {
    expect(toCanonicalCategory('Hotel')).toBe('Hotel');
    expect(toCanonicalCategory('')).toBe('');
  });

  it('reports whether a token is a known category', () => {
    expect(isKnownCategory('Cultural')).toBe(true);
    expect(isKnownCategory('Culinary')).toBe(true);
    expect(isKnownCategory('Hotel')).toBe(false);
  });
});
