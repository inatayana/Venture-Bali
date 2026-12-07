import { render, screen } from '@testing-library/react';
import ProfilePage from './page';
import { getCustomerSession } from '@/lib/customerGuard';

const mockGetSession = getCustomerSession as jest.Mock;

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));

jest.mock('@/lib/customerGuard', () => ({
  getCustomerSession: jest.fn(),
}));

jest.mock('@/components/layout/GlobalDesktopHeader', () => ({
  GlobalDesktopHeader: () => <div />,
}));

jest.mock('@/components/locale/LanguageSwitcher', () => ({ LanguageSwitcher: () => <div /> }));
jest.mock('@/components/currency/CurrencySelector', () => ({ CurrencySelector: () => <div /> }));
jest.mock('@/components/theme/ThemeSwitcher', () => ({ ThemeSwitcher: () => <div /> }));

const user = {
  accountId: 'acc-1',
  customerId: 'customer-1',
  name: 'I Wayan Guest',
  email: 'guest@example.com',
  tenantId: 'tenant-001',
  status: 'ACTIVE' as const,
  joinedAt: '2026-11-01T00:00:00.000Z',
  whatsapp: '6281234567890',
  countryCode: 'ID',
  hasPassword: false,
};

describe('ProfilePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows guest hub for unauthenticated visitors', async () => {
    mockGetSession.mockResolvedValue(null);

    render(await ProfilePage());

    expect(screen.getByRole('heading', { name: /your baliwild profile/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in \/ sign up/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /find a booking with booking id/i })).toBeInTheDocument();
  });

  it('shows the signed-in customer account and account links', async () => {
    mockGetSession.mockResolvedValue(user);

    render(await ProfilePage());

    expect(screen.getByRole('heading', { name: /my profile/i })).toBeInTheDocument();
    expect(screen.getByText('I Wayan Guest')).toBeInTheDocument();
    expect(screen.getByText('guest@example.com')).toBeInTheDocument();
    expect(screen.getByText(/verified/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my trips/i })).toHaveAttribute('href', '/trips');
    expect(screen.getByRole('link', { name: /wishlists/i })).toHaveAttribute('href', '/wishlists');
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });
});