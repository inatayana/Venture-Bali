import { NextResponse } from 'next/server';
import { guardAdminRoute } from '@/lib/adminGuard';
import { deleteAdminNotification } from '@/lib/adminNotifications';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(request: Request, context: RouteContext) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const scope = new URL(request.url).searchParams.get('tenantId') ?? '';

  if (!deleteAdminNotification(scope, id)) {
    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: 'Notification not found' } },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: { id } });
}
