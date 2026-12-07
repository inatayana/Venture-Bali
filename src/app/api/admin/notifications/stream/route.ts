import { guardAdminRoute } from '@/lib/adminGuard';
import { listAdminNotifications } from '@/lib/adminNotifications';
import { createSSEMessage, createSSEResponse, createSSEStream } from '@/lib/sseServer';

export const dynamic = 'force-dynamic';

const HEARTBEAT_MS = 30_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function GET(request: Request) {
  const guard = await guardAdminRoute('EDITOR');
  if (!guard.ok) return guard.response;

  const scope = new URL(request.url).searchParams.get('tenantId') ?? '';

  const stream = createSSEStream(
    (async function* () {
      yield createSSEMessage('connected', { scope, count: listAdminNotifications(scope).length }, { retry: 5000 });

      // Keep the connection alive and let the client reconnect cleanly. New
      // events are delivered by the notification API mutations; this channel
      // is intentionally read-only and tenant-scoped.
      while (true) {
        await sleep(HEARTBEAT_MS);
        yield createSSEMessage('heartbeat', { at: new Date().toISOString() });
      }
    })()
  );

  return createSSEResponse(stream);
}
