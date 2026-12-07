import { NextResponse } from 'next/server';
import type { AdminSession } from '@/lib/adminSession';
import { guardAdminRoute } from '@/lib/adminGuard';
import { prisma } from '@/lib/prisma';
import { requestIndexing } from '@/lib/seo-agent';
import { getGrowthMetrics } from '@/lib/growthMetrics';
import { isGeminiConfigured } from '@/lib/gemini';
import * as vendors from './vendors/route';
import * as content from './content/route';
import * as seo from './seo/route';
import * as growth from './growth/route';
import * as aiGenerate from './ai/generate/route';

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockRequestIndexing = requestIndexing as jest.MockedFunction<typeof requestIndexing>;
const mockGetGrowthMetrics = getGrowthMetrics as jest.MockedFunction<typeof getGrowthMetrics>;
const mockGeminiConfigured = isGeminiConfigured as jest.MockedFunction<typeof isGeminiConfigured>;

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    vendor: { findMany: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn(), count: jest.fn() },
    article: { findMany: jest.fn() },
  },
}));
jest.mock('@/lib/aiContent', () => ({
  addInternalLinks: jest.fn((value: string) => value),
  generateArticle: jest.fn(),
  getLinkableVentures: jest.fn().mockResolvedValue([]),
  saveArticle: jest.fn(),
}));
jest.mock('@/lib/seo-agent', () => ({
  auditCatalogueSeo: jest.fn().mockResolvedValue({ score: 100, issues: [], suggestions: [] }),
  suggestOrganicKeywords: jest.fn().mockResolvedValue([]),
  planBacklinkStrategy: jest.fn().mockResolvedValue({ targetSites: [], outreachTemplates: [] }),
  requestIndexing: jest.fn(),
}));
jest.mock('@/lib/growthMetrics', () => ({ getGrowthMetrics: jest.fn() }));
jest.mock('@/lib/gemini', () => ({
  generateText: jest.fn(),
  isGeminiConfigured: jest.fn(),
}));

jest.mock('@/lib/rateLimit.distributed', () => ({
  clientIp: () => '127.0.0.1',
  rateLimit: () => Promise.resolve({ allowed: true, remaining: 20, retryAfterSeconds: 0 }),
}));

const session: AdminSession = {
  adminId: 'admin-1',
  email: 'ops@baliwild.com',
  role: 'ADMIN',
  exp: Math.floor(Date.now() / 1000) + 3600,
};

function deny(code: 'UNAUTHORIZED' | 'FORBIDDEN', status: 401 | 403) {
  mockGuard.mockResolvedValue({
    ok: false,
    response: NextResponse.json({ success: false, error: { code } }, { status }),
  });
}

function allow() {
  mockGuard.mockResolvedValue({ ok: true, session });
}

function post(body: unknown) {
  return new Request('http://localhost/api/admin/seo', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

const routes = [
  ['vendors.GET', () => vendors.GET()],
  ['vendors.POST', () => vendors.POST(post({}))],
  ['vendors.PATCH', () => vendors.PATCH(post({}))],
  ['vendors.DELETE', () => vendors.DELETE(new Request('http://localhost/api/admin/vendors?id=v1'))],
  ['content.GET', () => content.GET(new Request('http://localhost/api/admin/content'))],
  ['content.POST', () => content.POST(post({}))],
  ['seo.GET', () => seo.GET(new Request('http://localhost/api/admin/seo?action=audit'))],
  ['seo.POST', () => seo.POST(post({ action: 'index', payload: { url: 'https://baliwild.com/blog/x' } }))],
  ['growth.GET', () => growth.GET()],
  ['ai.generate.POST', () => aiGenerate.POST(post({ type: 'hook', title: 'ATV', category: 'ATV' }))],
] as const;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('admin API role guards', () => {
  it.each(routes)('%s returns 401 for unauthenticated callers', async (_name, invoke) => {
    deny('UNAUTHORIZED', 401);
    const response = await invoke();
    expect(response.status).toBe(401);
  });

  it.each(routes)('%s returns 403 for VIEWER and never reaches its handler', async (_name, invoke) => {
    deny('FORBIDDEN', 403);
    const response = await invoke();
    expect(response.status).toBe(403);
    expect(prisma.vendor.findMany).not.toHaveBeenCalled();
    expect(prisma.vendor.create).not.toHaveBeenCalled();
    expect(prisma.article.findMany).not.toHaveBeenCalled();
    expect(mockGetGrowthMetrics).not.toHaveBeenCalled();
    expect(mockGeminiConfigured).not.toHaveBeenCalled();
  });

  it('allows an ADMIN session to reach a guarded handler', async () => {
    allow();
    mockGetGrowthMetrics.mockResolvedValue({ bookings: 1 } as never);

    const response = await growth.GET();

    expect(response.status).toBe(200);
    expect(mockGetGrowthMetrics).toHaveBeenCalledTimes(1);
  });
});

describe('Google instant indexing honesty', () => {
  it('reports not_configured as a non-success response', async () => {
    allow();
    mockRequestIndexing.mockResolvedValue({
      success: false,
      status: 'not_configured',
      message: 'Google Indexing API belum dikonfigurasi.',
    });

    const response = await seo.POST(
      post({ action: 'index', payload: { url: 'https://baliwild.com/blog/atv-ubud' } })
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(false);
    expect(json.data.status).toBe('not_configured');
    expect(json.data.success).toBe(false);
  });

  it('reports invalid_url as a non-success response', async () => {
    allow();
    mockRequestIndexing.mockResolvedValue({
      success: false,
      status: 'invalid_url',
      message: 'URL tidak valid.',
    });

    const json = await (
      await seo.POST(post({ action: 'index', payload: { url: 'http://baliwild.com/blog/x' } }))
    ).json();

    expect(json.success).toBe(false);
    expect(json.data.status).toBe('invalid_url');
  });
});
