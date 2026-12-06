import { extractInternalLinks, findOrphans, findCannibalization } from './contentAudit';

describe('extractInternalLinks', () => {
  it('finds internal catalogue/blog/activities paths', () => {
    const links = extractInternalLinks(
      'See [ATV](/experiences/1/ubud-atv) and [guide](/blog/ubud-guide) and [hub](/activities/atv).'
    );
    expect(links).toEqual(expect.arrayContaining(['/experiences/1/ubud-atv', '/blog/ubud-guide', '/activities/atv']));
  });
});

describe('findOrphans', () => {
  it('reports pages with no inbound internal link', () => {
    const orphans = findOrphans([
      { url: '/blog/a', content: 'Link to [b](/blog/b).' },
      { url: '/blog/b', content: 'No outbound links.' },
      { url: '/blog/c', content: 'Also links [b](/blog/b).' },
    ]);
    expect(orphans).toEqual(expect.arrayContaining(['/blog/a', '/blog/c']));
    expect(orphans).not.toContain('/blog/b');
  });
});

describe('findCannibalization', () => {
  it('groups URLs targeting the same keyword', () => {
    const groups = findCannibalization([
      { url: '/blog/a', content: '', primaryKeyword: 'Ubud ATV' },
      { url: '/blog/b', content: '', primaryKeyword: 'ubud atv' },
      { url: '/blog/c', content: '', primaryKeyword: 'Bali Rafting' },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].keyword).toBe('ubud atv');
    expect(groups[0].urls).toEqual(expect.arrayContaining(['/blog/a', '/blog/b']));
  });
});