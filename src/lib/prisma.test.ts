import { isDatabaseConfigured } from './prisma';

describe('isDatabaseConfigured', () => {
  const original = process.env.DATABASE_URL;

  afterEach(() => {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
  });

  it('is false when DATABASE_URL is missing or blank', () => {
    delete process.env.DATABASE_URL;
    expect(isDatabaseConfigured()).toBe(false);

    process.env.DATABASE_URL = '   ';
    expect(isDatabaseConfigured()).toBe(false);
  });

  it('is true when DATABASE_URL has a value', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/baliwild';
    expect(isDatabaseConfigured()).toBe(true);
  });
});
