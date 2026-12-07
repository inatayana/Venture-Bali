import { resolveCategory, type MegaCategoryShortLabel } from './taxonomy.ts';

/**
 * Normalise any accepted category token (canonical name, short label, slug or
 * alias) to the canonical short label that the database stores.
 *
 * `Venture.category` holds the short label (e.g. `Cultural`), which is what the
 * catalogue query filters on. Ingestion paths such as `scripts/seed-v1-1-products.ts`
 * must not write aliases like `Culinary` into the database, otherwise the
 * product disappears from its category page.
 */
export function toCanonicalCategory(input: string): string {
  return resolveCategory(input)?.short ?? input;
}

/** True when the token maps to a short label (i.e. the category exists). */
export function isKnownCategory(input: string): input is MegaCategoryShortLabel {
  return resolveCategory(input) !== null;
}
