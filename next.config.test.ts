import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
  PHASE_PRODUCTION_SERVER,
} from 'next/constants';

import nextConfig from './next.config.js';

describe('next.config', () => {
  const previousSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const previousAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  afterEach(() => {
    if (previousSupabaseUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previousSupabaseUrl;

    if (previousAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = previousAppUrl;
  });

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_APP_URL;
  });

  const canonicalPatterns = [
    { protocol: 'https', hostname: 'baliwild.com', pathname: '/**' },
    { protocol: 'https', hostname: 'www.baliwild.com', pathname: '/**' },
  ];

  it('writes dev output outside the production build directory', () => {
    expect(nextConfig(PHASE_DEVELOPMENT_SERVER).distDir).toBe('.next-dev');
  });

  it('keeps the production build in .next for deployment', () => {
    expect(nextConfig(PHASE_PRODUCTION_BUILD).distDir).toBe('.next');
    expect(nextConfig(PHASE_PRODUCTION_SERVER).distDir).toBe('.next');
  });

  it('keeps the SVG image optimizer settings and WebP-only output', () => {
    expect(nextConfig(PHASE_PRODUCTION_SERVER).images).toEqual({
      dangerouslyAllowSVG: true,
      contentDispositionType: 'inline',
      // AVIF stays off until the Next upgrade clears GHSA-2xp9-vwfh-vxw4.
      formats: ['image/webp'],
      remotePatterns: canonicalPatterns,
    });
  });

  it('allows the Supabase storage host through the image optimizer', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://demo.supabase.co';
    expect(nextConfig(PHASE_PRODUCTION_SERVER).images.remotePatterns).toEqual([
      {
        protocol: 'https',
        hostname: 'demo.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      ...canonicalPatterns,
    ]);
  });

  it('ignores an invalid Supabase URL', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'not-a-url';
    expect(nextConfig(PHASE_PRODUCTION_SERVER).images.remotePatterns).toEqual(
      canonicalPatterns,
    );
  });

  it('allows absolute media URLs on the deployment host', () => {
    // Regression: a venture image stored as https://baliwild.com/images/... made
    // next/image throw (HTTP 500) because the hostname was not configured.
    process.env.NEXT_PUBLIC_APP_URL = 'https://staging.baliwild.com';
    const patterns = nextConfig(PHASE_PRODUCTION_SERVER).images.remotePatterns ?? [];

    expect(
      patterns.some(
        pattern =>
          pattern.hostname === 'baliwild.com' && pattern.protocol === 'https',
      ),
    ).toBe(true);
    expect(
      patterns.some(pattern => pattern.hostname === 'staging.baliwild.com'),
    ).toBe(true);
  });

  it('does not duplicate the canonical host when the app URL matches it', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'https://baliwild.com';
    expect(nextConfig(PHASE_PRODUCTION_SERVER).images.remotePatterns).toEqual(
      canonicalPatterns,
    );
  });

  it('ships report-only CSP and popup-safe headers', async () => {
    const headersFn = nextConfig(PHASE_PRODUCTION_SERVER).headers;
    if (!headersFn) throw new Error('headers() is not configured');

    const [entry] = await headersFn();
    const headers = Object.fromEntries(
      (entry?.headers ?? []).map((header: { key: string; value: string }) => [
        header.key,
        header.value,
      ]),
    );

    expect(headers['Content-Security-Policy-Report-Only']).toContain(
      "default-src 'self'",
    );
    expect(headers['Content-Security-Policy-Report-Only']).not.toContain(
      "'unsafe-eval'",
    );
    expect(headers['Content-Security-Policy']).toBeUndefined();
    expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin-allow-popups');
    expect(headers['X-DNS-Prefetch-Control']).toBe('on');
  });
});
