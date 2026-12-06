import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { GET, POST } from './route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    article: { findMany: jest.fn(), count: jest.fn(), create: jest.fn() },
    articleVenture: { createMany: jest.fn() },
    contentBrief: { create: jest.fn() },
  },
}));
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockCreate = prisma.article.create as jest.Mock;
const mockCreateMany = prisma.articleVenture.createMany as jest.Mock;
const mockBrief = prisma.contentBrief.create as jest.Mock;
const mockFindMany = prisma.article.findMany as jest.Mock;
const mockCount = prisma.article.count as jest.Mock;

const session: AdminSession = {
  adminId: 'admin-1',
  email: 'editor@baliwild.com',
  role: 'EDITOR',
  exp: Math.floor(Date.now() / 1000) + 3600,
};

const validBody = {
  title: 'Ubud ATV Ride through Rice Terraces and Waterfalls',
  primaryKeyword: 'Ubud ATV',
  slug: 'ubud-atv-ride',
  metaDescription:
    'A practical guide to the Ubud ATV ride: route, duration, what to bring, safety and how to book a guided Bali adventure.',
  category: 'ATV',
  content: 'Ubud ATV is a guided ride through rice terraces and jungle. '.repeat(30),
  relatedVentureIds: ['venture-1'],
  destination: 'Ubud',
};

function request(body: unknown) {
  return new Request('http://localhost/api/admin/articles', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockGuard.mockResolvedValue({ ok: true, session });
  mockCreate.mockResolvedValue({ id: 'article-1', slug: 'ubud-atv-ride', status: 'DRAFT', publishedAt: null });
  mockCreateMany.mockResolvedValue({ count: 1 });
  mockBrief.mockResolvedValue({ id: 'brief-1' });
});

describe('POST /api/admin/articles (manual create)', () => {
  it('returns 401 for unauthenticated callers', async () => {
    mockGuard.mockResolvedValue({ ok: false, response: NextResponse.json({ success: false }, { status: 401 }) });
    expect((await POST(request(validBody))).status).toBe(401);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('creates a compliant draft and links related ventures', async () => {
    const response = await POST(request(validBody));
    expect(response.status).toBe(200);
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreateMany).toHaveBeenCalledWith(
      expect.objectContaining({ data: [{ articleId: 'article-1', ventureId: 'venture-1' }] })
    );
    expect(mockBrief).toHaveBeenCalledTimes(1);
    expect(revalidatePath).toHaveBeenCalledWith('/admin/content');
  });

  it('rejects content that violates the shared SEO validator', async () => {
    const response = await POST(request({ ...validBody, title: 'Cheap ATV' }));
    expect(response.status).toBe(422);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe('GET /api/admin/articles', () => {
  it('returns a paginated list', async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);
    const response = await GET(new Request('http://localhost/api/admin/articles'));
    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.data.totalPages).toBe(1);
  });
});