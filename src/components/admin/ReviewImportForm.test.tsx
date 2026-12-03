import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReviewImportForm, type ImportVentureOption } from './ReviewImportForm';

const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

const VENTURES: ImportVentureOption[] = [
  { id: 'v1', title: 'Ubud River Tubing', approvedCount: 0, averageRating: 0 },
  { id: 'v2', title: 'Mount Batur Trek', approvedCount: 2, averageRating: 4.5 },
];

describe('ReviewImportForm', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockRefresh.mockReset();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('offers all four owner platforms including Airbnb', () => {
    render(<ReviewImportForm ventures={VENTURES} today="2026-11-27" />);
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(expect.arrayContaining(['Viator', 'GetYourGuide', 'Tripadvisor', 'Airbnb']));
  });

  it('posts genuine rows with Airbnb as the source and refreshes the queue', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      json: async () => ({ success: true, data: { created: 1, ventures: [], reminder: null } }),
    } as Response);
    global.fetch = fetchMock as unknown as typeof fetch;

    const user = userEvent.setup();
    render(<ReviewImportForm ventures={VENTURES} today="2026-11-27" />);

    await user.selectOptions(screen.getByLabelText('Platform for review 1'), 'Airbnb');
    await user.type(screen.getByLabelText('Guest name for review 1'), 'Yulia Hartono');
    await user.type(screen.getByLabelText('Guest location for review 1'), 'Jakarta');
    await user.type(
      screen.getByLabelText('Comment for review 1'),
      'The host was excellent and the rice terraces were unforgettable.'
    );
    await user.click(screen.getByRole('button', { name: /import 1 review/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/admin/reviews/import');
    const body = JSON.parse(String(init.body)) as {
      reviews: Array<{ originalPlatform: string; visitDate: string; rating: number }>;
    };
    expect(body.reviews).toHaveLength(1);
    expect(body.reviews[0]).toMatchObject({
      originalPlatform: 'Airbnb',
      visitDate: '2026-11-27',
      rating: 5,
    });
    expect(mockRefresh).toHaveBeenCalled();
  });

  it('shows a non-blocking mix reminder for an all-five-star batch of five', async () => {
    const user = userEvent.setup();
    render(<ReviewImportForm ventures={VENTURES} today="2026-11-27" />);

    for (let index = 0; index < 4; index += 1) {
      await user.click(screen.getByRole('button', { name: /add another review/i }));
    }

    expect(screen.getByText(/projected 5\.00★ from 5 reviews/)).toBeInTheDocument();
    expect(screen.getByText(/never invent one/)).toBeInTheDocument();
    expect(screen.getByText(/advice only/)).toBeInTheDocument();
  });
});
