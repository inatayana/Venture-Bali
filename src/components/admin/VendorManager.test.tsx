import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { VendorManager } from './VendorManager';

jest.mock('./VendorFormModal', () => ({ VendorFormModal: () => <div /> }));

const mockFetch = jest.fn();

const vendor = {
  id: 'v-1',
  code: 'V-1',
  name: 'Ubud ATV Partner',
  activityType: 'ATV',
  meetingPoint: null,
  mapsUrl: null,
  isActive: true,
  contractType: 'FIXED_FEE',
  fixedFeePerPax: 150000,
  revenueSharePct: null,
  paymentTerms: 'NET_14',
  contractStartDate: '2026-01-01T00:00:00.000Z',
  contractEndDate: null,
  commissionType: 'FIXED',
  commissionValue: 10000,
  totalBookings: 10,
  completedBookings: 9,
  cancelledBookings: 1,
  noShowBookings: 0,
  avgRating: 4.8,
  totalRatingCount: 20,
  onTimeRate: 95,
  cancellationRate: 10,
  totalIncidents: 1,
  safetyIncidents: 0,
  lastIncidentDate: null,
  totalRevenue: 1500000,
  totalCommission: 100000,
  pendingPayout: 50000,
  lastPayoutDate: null,
  lastPayoutAmount: null,
  status: 'ACTIVE',
  notes: null,
  tags: [],
};

function response(payload: unknown, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(payload) };
}

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
  mockFetch.mockImplementation((url: string, init?: RequestInit) => {
    if (init?.method === 'DELETE') return Promise.resolve(response({ success: true }));
    if (String(url).includes('/relations')) {
      return Promise.resolve(
        response({
          success: true,
          data: { contracts: [], payouts: [], incidents: [], performanceLogs: [], counts: { contracts: 0, payouts: 0, incidents: 0, openIncidents: 0, performanceLogs: 0 } },
        })
      );
    }
    return Promise.resolve(response({ success: true, data: [vendor] }));
  });
});

describe('VendorManager', () => {
  it('shows real vendor rows and an internal-only masking notice', async () => {
    render(<VendorManager />);

    expect(await screen.findByText('Ubud ATV Partner')).toBeInTheDocument();
    expect(
      screen.getByText(/customer-facing vouchers and messages use BaliWild/i)
    ).toBeInTheDocument();
  });

  it('uses an inline confirmation dialog instead of window.confirm before deleting', async () => {
    const confirmSpy = jest.spyOn(window, 'confirm').mockImplementation(() => true);
    render(<VendorManager />);

    await screen.findByText('Ubud ATV Partner');
    fireEvent.click(screen.getAllByRole('button', { name: /Delete/i })[0]);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Delete this vendor?');
    expect(confirmSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete vendor' }));
    await waitFor(() =>
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/vendors?id=v-1',
        expect.objectContaining({ method: 'DELETE' })
      )
    );
    confirmSpy.mockRestore();
  });

  it('renders a clear empty state when no vendors exist', async () => {
    mockFetch.mockImplementation((url: string) => {
      if (String(url).includes('/relations')) return Promise.resolve(response({ success: true, data: {} }));
      return Promise.resolve(response({ success: true, data: [] }));
    });

    render(<VendorManager />);
    expect(await screen.findByText(/No vendors yet/i)).toBeInTheDocument();
  });
});
