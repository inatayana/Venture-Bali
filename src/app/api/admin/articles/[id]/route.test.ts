import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { GET, PATCH, DELETE } from './route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    article: { findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
    articleVenture: { deleteMany: jest.fn(), createMany: jest.fn() },
  },
}));
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockFindUnique = prisma.article.findUnique as jest.Mock;
const mockUpdate = prisma.article.update as jest.Mock;
const mockDelete = prisma.article.delete as jest.Mock;

const editor: AdminSession = { adminId: 'a1', email: 'e@x.com', role: 'EDITOR', exp: 9999999999 };
const admin: AdminSession = { adminId: 'a2', email: 'a@x.com', role: 'ADMIN', exp: 9999999999 };
const context = { params: Promise.resolve({ id: 'article-1' }) };

const existing = {
  id: 'article-1',
  slug: 'ubud-atv-ride',
  title: { en: 'Ubud ATV Ride through Rice Terraces and Waterfalls' },
  metaDesc: { en: 'A practical guide to the Ubud ATV ride: route, duration, safety and booking.' },
  content: 'Ubud ATV is a guided ride through rice terraces and jungle. '.repeat(30),
  tags: ['ATV', 'Ubud'],
  lang: 'en',
  status: 'DRAFT',
  publishedAt: null,
  scheduledFor: null,
};

function request(body: unknown) {
  return new Request('http://localhost/api/admin/articles/article-1', {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockFindUnique.mockResolvedValue(existing);
  mockUpdate.mockResolvedValue({ id: 'article-1', slug: 'ubud-atv-ride', status: 'PUBLISHED', publishedAt: new Date(), seoScore: 90 });
  mockDelete.mockResolvedValue({ id: 'article-1' });
});

describe('PATCH /api/admin/articles/[id]', () => {
  it('blocks an EDITOR from publishing', async () => {
    mockGuard.mockResolvedValue({ ok: true, session: editor });
    const response = await PATCH(request({ status: 'PUBLISHED' }), context);
    expect(response.status).toBe(403);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('lets an ADMIN publish and stamps publishedAt', async () => {
    mockGuard.mockResolvedValue({ ok: true, session: admin });
    const response = await PATCH(request({ status: 'PUBLISHED' }), context);
    expect(response.status).toBe(200);
    expect(mockUpdate.mock.calls[0][0].data.publishedAt).toBeInstanceOf(Date);
    expect(revalidatePath).toHaveBeenCalledWith('/blog/ubud-atv-ride');
  });

  it('rejects field edits that break the SEO validator', async () => {
    mockGuard.mockResolvedValue({ ok: true, session: editor });
    const response = await PATCH(request({ title: 'Cheap ATV' }), context);
    expect(response.status).toBe(422);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('returns 404 when the article is missing', async () => {
    mockGuard.mockResolvedValue({ ok: true, session: admin });
    mockFindUnique.mockResolvedValue(null);
    expect((await PATCH(request({ status: 'PUBLISHED' }), context)).status).toBe(404);
  });
});

describe('GET /api/admin/articles/[id]', () => {
  it('returns 404 for a missing article', async () => {
    mockGuard.mockResolvedValue({ ok: true, session: editor });
    mockFindUnique.mockResolvedValue(null);
    expect((await GET(new Request('http://localhost'), context)).status).toBe(404);
  });
});

describe('DELETE /api/admin/articles/[id]', () => {
  it('returns 401 for unauthenticated callers', async () => {
    mockGuard.mockResolvedValue({ ok: false, response: NextResponse.json({ success: false }, { status: 401 }) });
    expect((await DELETE(new Request('http://localhost', { method: 'DELETE' }), context)).status).toBe(401);
    expect(mockDelete).not.toHaveBeenCalled();
  });
});