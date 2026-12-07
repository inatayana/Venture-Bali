import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AiContentWizard } from './AiContentWizard';

const mockFetch = jest.fn();

const article = {
  id: 'article-1',
  slug: 'atv-ubud-guide',
  title: { en: 'Ubud ATV Jungle Ride through Rice Terraces and Waterfalls' },
  keywords: [],
  tags: [],
  publishedAt: null,
  aiGenerated: true,
  createdAt: '2026-12-01T00:00:00.000Z',
};

function response(status: number, payload: unknown) {
  return { ok: status < 400, status, json: () => Promise.resolve(payload) };
}

beforeEach(() => {
  mockFetch.mockReset();
  global.fetch = mockFetch as unknown as typeof fetch;
  mockFetch.mockImplementation((url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    if (method === 'GET') {
      return Promise.resolve(
        response(200, {
          success: true,
          data: { articles: [article], ventures: [], page: 1, pageSize: 50, total: 80, totalPages: 2 },
        })
      );
    }
    if (method === 'POST') {
      return Promise.resolve(
        response(400, {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The article request is invalid',
            fields: { title: ['String must contain at least 45 character(s)'] },
          },
        })
      );
    }
    return Promise.resolve(response(200, { success: true, data: {} }));
  });
});

describe('AiContentWizard', () => {
  it('shows field-level validation errors from the API', async () => {
    render(<AiContentWizard />);

    fireEvent.change(screen.getByLabelText(/Title \(45-60 characters\)/i), {
      target: { value: 'Too short' },
    });
    fireEvent.change(screen.getByLabelText(/Primary keyword/i), { target: { value: 'Ubud ATV' } });
    fireEvent.click(screen.getByRole('button', { name: /Generate article/i }));

    expect(
      await screen.findByText(/String must contain at least 45 character\(s\)/i)
    ).toBeInTheDocument();
  });

  it('links to the public article and supports publish/delete actions', async () => {
    render(<AiContentWizard />);

    const link = await screen.findByRole('link', { name: /Ubud ATV Jungle Ride/i });
    expect(link).toHaveAttribute('href', '/blog/atv-ubud-guide');

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() =>
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/content/article-1', expect.objectContaining({ method: 'PATCH' }))
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText(/Delete this article\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Delete article/i }));
    await waitFor(() =>
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/content/article-1', expect.objectContaining({ method: 'DELETE' }))
    );
  });

  it('offers pagination when there is more than one page', async () => {
    render(<AiContentWizard />);
    expect(await screen.findByText(/Page 1 of 2/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });
});
