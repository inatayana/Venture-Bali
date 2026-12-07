import {
  deleteAdminNotification,
  listAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
  pushAdminNotification,
} from './adminNotifications';

describe('adminNotifications', () => {
  const scope = `test-${Date.now()}`;
  const base = {
    type: 'system' as const,
    title: 'Test',
    message: 'Message',
    read: false,
    createdAt: '2026-12-03T00:00:00.000Z',
  };

  it('stores, sorts and scopes notifications', () => {
    pushAdminNotification(scope, { ...base, id: 'a', createdAt: '2026-12-03T01:00:00.000Z' });
    pushAdminNotification(scope, { ...base, id: 'b', createdAt: '2026-12-03T02:00:00.000Z' });
    pushAdminNotification(`${scope}-other`, { ...base, id: 'c' });

    expect(listAdminNotifications(scope).map((item) => item.id)).toEqual(['b', 'a']);
    expect(listAdminNotifications(`${scope}-other`).map((item) => item.id)).toEqual(['c']);
  });

  it('marks one or all as read and deletes', () => {
    const markScope = `${scope}-read`;
    pushAdminNotification(markScope, { ...base, id: 'a' });
    pushAdminNotification(markScope, { ...base, id: 'b' });

    expect(markAdminNotificationRead(markScope, 'a')).toBe(true);
    expect(listAdminNotifications(markScope).find((item) => item.id === 'a')?.read).toBe(true);

    expect(markAllAdminNotificationsRead(markScope)).toBe(2);
    expect(listAdminNotifications(markScope).every((item) => item.read)).toBe(true);

    expect(deleteAdminNotification(markScope, 'a')).toBe(true);
    expect(deleteAdminNotification(markScope, 'missing')).toBe(false);
    expect(listAdminNotifications(markScope)).toHaveLength(1);
  });
});
