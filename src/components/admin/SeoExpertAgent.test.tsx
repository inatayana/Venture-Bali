import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SeoExpertAgent } from './SeoExpertAgent';

const mockFetch = jest.fn();

function response(payload: unknown) {
  return { json: () => Promise.resolve(payload) };
}

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
  mockFetch.mockImplementation((url: string, init?: RequestInit) => {
    const target = String(url);
    if (target.includes('action=audit')) {
      return Promise.resolve(
        response({ success: true, data: { score: 100, issues: [], suggestions: [] } })
      );
    }
    if (target.includes('action=keywords')) {
      return Promise.resolve(response({ success: true, data: [] }));
    }
    if (init?.method === 'POST' && target.includes('/api/admin/seo')) {
      const body = JSON.parse(String(init.body)) as { action: string };
      if (body.action === 'backlinks') {
        return Promise.resolve(
          response({ success: true, data: { targetSites: [], outreachTemplates: [] } })
        );
      }
      return Promise.resolve(
        response({
          success: false,
          data: {
            success: false,
            status: 'not_configured',
            message: 'Google Indexing API belum dikonfigurasi.',
          },
        })
      );
    }
    return Promise.resolve(response({ success: true, data: {} }));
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

describe('SeoExpertAgent controlled inputs', () => {
  it('sends the selected category with the keyword request', async () => {
    render(<SeoExpertAgent />);

    fireEvent.click(screen.getByRole('button', { name: 'Organic Keywords' }));
    fireEvent.change(await screen.findByLabelText('Keyword category'), {
      target: { value: 'Rafting' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Generate Suggestions/i }));

    await waitFor(() =>
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/seo?action=keywords&category=Rafting'
      )
    );
  });

  it('uses controlled backlink topic state instead of document.querySelector', async () => {
    render(<SeoExpertAgent />);

    fireEvent.click(screen.getByRole('button', { name: 'Backlink Strategy' }));
    fireEvent.change(await screen.findByLabelText('Backlink Target Topic'), {
      target: { value: 'Best ATV Ride in Ubud' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Plan Strategy/i }));

    await waitFor(() => {
      const call = mockFetch.mock.calls.find(
        ([, init]) => init?.method === 'POST' && String(init.body).includes('backlinks')
      );
      expect(call).toBeDefined();
      expect(String(call?.[1]?.body)).toContain('Best ATV Ride in Ubud');
    });
  });

  it('shows empty states before any generation', async () => {
    render(<SeoExpertAgent />);

    fireEvent.click(screen.getByRole('button', { name: 'Organic Keywords' }));
    expect(
      await screen.findByText(/No keyword suggestions yet/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Backlink Strategy' }));
    expect(await screen.findByText(/No outreach plan yet/i)).toBeInTheDocument();
  });
});
