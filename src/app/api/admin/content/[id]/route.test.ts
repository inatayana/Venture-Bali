import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { PATCH, DELETE } from './route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    article: { findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
  },
}));
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockFindUnique = prisma.article.findUnique as jest.Mock;
const mockUpdate = prisma.article.update as jest.Mock;
const mockDelete = prisma.article.delete as jest.Mock;
const mockRevalidate = revalidatePath as jest.MockedFunction<typeof revalidatePath>;

const session: AdminSession = {
  adminId: 'admin-1',
  email: 'ops@baliwild.com',
  role: 'ADMIN',
  exp: Math.floor(Date.now() / 1000) + 3600,
};
const context = { params: Promise.resolve({ id: 'article-1' }) };

function allow() {
  mockGuard.mockResolvedValue({ ok: true, session });
}

function request(body: unknown) {
  return new Request('http://localhost/api/admin/content/article-1', {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockFindUnique.mockResolvedValue({ slug: 'atv-ubud-guide' });
  mockUpdate.mockResolvedValue({ id: 'article-1', slug: 'atv-ubud-guide', publishedAt: new Date() });
  mockDelete.mockResolvedValue({ id: 'article-1' });
});

describe('admin content article lifecycle', () => {
  it('returns 401 for unauthenticated callers', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false }, { status: 401 }),
    });

    expect((await PATCH(request({ published: true }), context)).status).toBe(401);
    expect((await DELETE(request({}), context)).status).toBe(401);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('returns 403 for VIEWER', async () => {
    mockGuard.mockResolvedValue({
      ok: false,
      response: NextResponse.json({ success: false }, { status: 403 }),
    });

    expect((await PATCH(request({ published: true }), context)).status).toBe(403);
    expect((await DELETE(request({}), context)).status).toBe(403);
  });

  it('rejects a non-boolean published value', async () => {
    allow();
    const response = await PATCH(request({ published: 'yes' }), context);
    expect(response.status).toBe(400);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('publishes and unpublishes an article, revalidating the blog route', async () => {
    allow();

    await PATCH(request({ published: true }), context);
    await PATCH(request({ published: false }), context);

    expect(mockUpdate).toHaveBeenCalledTimes(2);
    expect(mockUpdate.mock.calls[0][0].data.publishedAt).toBeInstanceOf(Date);
    expect(mockUpdate.mock.calls[1][0].data.publishedAt).toBeNull();
    expect(mockRevalidate).toHaveBeenCalledWith('/blog/atv-ubud-guide');
  });

  it('deletes an existing article and revalidates', async () => {
    allow();
    const response = await DELETE(request({}), context);
    expect(response.status).toBe(200);
    expect(mockDelete).toHaveBeenCalledWith({ where: { id: 'article-1' } });
    expect(mockRevalidate).toHaveBeenCalledWith('/admin/content');
  });

  it('returns 404 when the article does not exist', async () => {
    allow();
    mockFindUnique.mockResolvedValue(null);
    const response = await DELETE(request({}), context);
    expect(response.status).toBe(404);
    expect(mockDelete).not.toHaveBeenCalled();
  });
});
