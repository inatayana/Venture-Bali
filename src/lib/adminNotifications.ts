/**
 * Internal operator notification bus.
 *
 * No database model is introduced: notifications are lightweight, ephemeral
 * console events. Adding a persisted Notification table would require a
 * migration and is intentionally out of scope for this PR.
 */

export interface AdminNotification {
  id: string;
  type: 'booking' | 'payment' | 'review' | 'system' | 'refund' | 'booking_confirmed' | 'booking_cancelled' | 'payment_received' | 'review_submitted' | 'refund_requested';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  actionLabel?: string;
}

const globalStore = globalThis as unknown as {
  __baliwildAdminNotifications?: Map<string, AdminNotification[]>;
};

const store = globalStore.__baliwildAdminNotifications ?? new Map<string, AdminNotification[]>();
globalStore.__baliwildAdminNotifications = store;

export function listAdminNotifications(scope: string): AdminNotification[] {
  return [...(store.get(scope) ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function pushAdminNotification(scope: string, notification: AdminNotification): void {
  const current = store.get(scope) ?? [];
  store.set(scope, [notification, ...current].slice(0, 100));
}

export function markAdminNotificationRead(scope: string, id: string): boolean {
  const current = store.get(scope) ?? [];
  const next = current.map((item) => (item.id === id ? { ...item, read: true } : item));
  store.set(scope, next);
  return next.some((item) => item.id === id && item.read);
}

export function markAllAdminNotificationsRead(scope: string): number {
  const current = store.get(scope) ?? [];
  const next = current.map((item) => ({ ...item, read: true }));
  store.set(scope, next);
  return next.length;
}

export function deleteAdminNotification(scope: string, id: string): boolean {
  const current = store.get(scope) ?? [];
  const next = current.filter((item) => item.id !== id);
  store.set(scope, next);
  return next.length !== current.length;
}
