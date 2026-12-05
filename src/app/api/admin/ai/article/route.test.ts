import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { rateLimit } from '@/lib/rateLimit.distributed';
import { generateArticleOutline, generateArticleDraft } from '@/lib/aiArticle';
import { POST } from './route';
import type { AdminSession } from '@/lib/adminSession';

jest.mock('@/lib/adminGuard', () => ({ guardAdminRoute: jest.fn() }));
jest.mock('@/lib/rateLimit.distributed', () => ({ rateLimit: jest.fn(), clientIp: () => '127.0.0.1' }));
jest.mock('@/lib/aiArticle', () => ({ generateArticleOutline: jest.fn(), generateArticleDraft: jest.fn() }));

const mockGuard = guardAdminRoute as jest.MockedFunction<typeof guardAdminRoute>;
const mockLimit = rateLimit as jest.MockedFunction<typeof rateLimit>;
const mockOutline = generateArticleOutline as jest.Mock;
const mockDraft = generateArticleDraft as jest.Mock;

const session: AdminSession = { adminId: 'a1', email: 'e@x.com', role: 'EDITOR', exp: 9999999999 };

function request(body: unknown) {
  return new Request('http://localhost/api/admin/ai/article', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockGuard.mockResolvedValue({ ok: true, session });
  mockLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0, remaining: 5 });
});

describe('POST /api/admin/ai/article', () => {
  it('returns 401 for unauthenticated callers', async () => {
    mockGuard.mockResolvedValue({ ok: false, response: NextResponse.json({ success: false }, { status: 401 }) });
    expect((await POST(request({ action: 'outline' }))).status).toBe(401);
  });

  it('returns 429 when the shared quota is hit', async () => {
    mockLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 120, remaining: 0 });
    const response = await POST(
      request({ action: 'outline', title: 'Ubud ATV Ride through Rice Terraces', primaryKeyword: 'Ubud ATV', category: 'ATV' })
    );
    expect(response.status).toBe(429);
  });

  it('validates the request body', async () => {
    const response = await POST(request({ action: 'outline', title: 'x' }));
    expect(response.status).toBe(400);
  });

  it('returns the outline from the AI lib', async () => {
    mockOutline.mockResolvedValue({ data: { outline: ['## What to expect'] }, rejection: null });
    const response = await POST(
      request({ action: 'outline', title: 'Ubud ATV Ride through Rice Terraces', primaryKeyword: 'Ubud ATV', category: 'ATV' })
    );
    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.data.outline).toEqual(['## What to expect']);
  });

  it('surfaces a generation rejection as 422', async () => {
    mockDraft.mockResolvedValue({ data: null, rejection: 'quota exhausted' });
    const response = await POST(
      request({ action: 'draft', title: 'Ubud ATV Ride through Rice Terraces', primaryKeyword: 'Ubud ATV', category: 'ATV' })
    );
    expect(response.status).toBe(422);
  });
});