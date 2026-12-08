import fs from 'fs';
import path from 'path';

import { resolveCategory } from '../src/lib/taxonomy';

/**
 * Guard rails for the V1.1 seed data.
 *
 * Regression: the first V1.1 seed stored `https://baliwild.com/images/products/*.jpg`
 * as `imageUrl`. That hostname was not configured in `images.remotePatterns`, so
 * `next/image` threw during render and the home page, catalogue and every new
 * product page answered with HTTP 500. The files did not exist either.
 *
 * These assertions keep seeded media local, existing on disk, and inside the
 * canonical taxonomy so a bad row can never reach a rendered page again.
 */
const repoRoot = path.resolve(__dirname, '..');
const seedPath = path.join(repoRoot, 'scripts', 'seed-v1-1-products.ts');
const seedSource = fs.readFileSync(seedPath, 'utf8');

function uniqueValues(pattern: RegExp): string[] {
  const values = new Set<string>();
  for (const match of seedSource.matchAll(pattern)) {
    if (match[1]) values.add(match[1]);
  }
  return [...values];
}

describe('V1.1 product seed data', () => {
  const imageUrls = uniqueValues(/imageUrl:\s*'([^']+)'/g);
  const categories = uniqueValues(/^\s+category:\s*'([^']+)'/gm);

  it('seeds Pillar 2 and Pillar 3 categories and images', () => {
    expect(categories.length).toBeGreaterThanOrEqual(3);
    expect(imageUrls.length).toBeGreaterThanOrEqual(3);
  });

  it('never stores an absolute URL for product media', () => {
    for (const imageUrl of imageUrls) {
      expect(imageUrl).toMatch(/^\/images\//);
    }
  });

  it('points every product image at a file that exists in public/', () => {
    for (const imageUrl of imageUrls) {
      const filePath = path.join(repoRoot, 'public', imageUrl.replace(/^\//, ''));
      expect(fs.existsSync(filePath)).toBe(true);
    }
  });

  it('uses accepted taxonomy tokens for every seeded product', () => {
    expect(categories.length).toBeGreaterThan(0);
    for (const category of categories) {
      // Canonical name, short label or alias: all resolve. The seed script then
      // writes the short label through toCanonicalCategory().
      expect(resolveCategory(category)).not.toBeNull();
    }
  });

  it('is runnable with plain node type stripping', () => {
    // Node's --experimental-strip-types loader cannot resolve extensionless
    // relative imports, so the in-repo modules must be imported with `.ts`.
    const relativeImports = uniqueValues(/from '(\.[^']+)'/g);
    for (const specifier of relativeImports) {
      expect(specifier).toMatch(/\.ts$/);
    }
  });
});
