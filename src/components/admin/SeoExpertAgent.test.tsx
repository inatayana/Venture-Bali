import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SeoExpertAgent } from './SeoExpertAgent';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
  mockFetch.mockImplementation((url: string) => {
    if (String(url).includes('action=audit')) {
      return Promise.resolve({
        json: () => Promise.resolve({ success: true, data: { score: 100, issues: [], suggestions: [] } }),
      });
    }
    return Promise.resolve({
      json: () =>
        Promise.resolve({
          success: false,
          data: {
            success: false,
            status: 'not_configured',
            message: 'Google Indexing API belum dikonfigurasi.',
          },
        }),
    });
  });
});

describe('SeoExpertAgent indexing feedback', () => {
  it('shows an amber warning instead of a green success for not_configured', async () => {
    render(<SeoExpertAgent />);

    fireEvent.click(screen.getByRole('button', { name: 'Instant Indexing' }));
    const submit = await screen.findByRole('button', { name: 'Request Indexing' });
    fireEvent.change(screen.getByPlaceholderText(/baliwild\.com\/experiences/i), {
      target: { value: 'https://baliwild.com/blog/atv-ubud' },
    });
    fireEvent.click(submit);

    const notice = await screen.findByRole('status');
    await waitFor(() =>
      expect(notice).toHaveTextContent('Google Indexing API belum dikonfigurasi.')
    );
    expect(notice.className).toContain('bg-amber-50');
    expect(notice.className).not.toContain('bg-green-50');
  });
});
