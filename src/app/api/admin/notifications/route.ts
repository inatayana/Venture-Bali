import { NextResponse } from 'next/server';
import { z } from 'zod';
import { guardAdminRoute } from '@/lib/adminGuard';
import { listAdminNotifications, markAllAdminNotificationsRead, markAdminNotificationRead } from '@/lib/adminNotifications';

export const dynamic = 'force-dynamic';

const querySchema = z.object({ tenantId: z.string().max(80).default('') });
const readSchema = z.object({
  id: z.string().min(1).optional(),
  all: z.boolean().optional(),
});

export async function GET(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid tenant scope' }, { status: 400 });
  }

  return NextResponse.json({ success: true, data: listAdminNotifications(parsed.data.tenantId) });
}

export async function PATCH(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const body = await request.json().catch(() => null);
  const parsed = readSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.id && !parsed.data.all)) {
    return NextResponse.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'Provide id or all: true' } },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('tenantId') ?? '';
  const updated = parsed.data.all
    ? markAllAdminNotificationsRead(scope)
    : markAdminNotificationRead(scope, parsed.data.id as string)
      ? 1
      : 0;

  return NextResponse.json({ success: true, data: { updated } });
}
