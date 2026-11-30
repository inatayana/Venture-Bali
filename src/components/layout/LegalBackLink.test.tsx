import { fireEvent, render, screen } from '@testing-library/react';
import { LegalBackLink } from './LegalBackLink';

const mockBack = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: (...args: unknown[]) => mockBack(...args) }),
}));

function setHistoryLength(length: number) {
  Object.defineProperty(window.history, 'length', {
    configurable: true,
    value: length,
  });
}

beforeEach(() => {
  mockBack.mockReset();
});

describe('LegalBackLink', () => {
  it('returns to the previous page and its scroll position when history exists', () => {
    setHistoryLength(2);
    render(<LegalBackLink />);

    const link = screen.getByRole('link', { name: /Back to previous page/i });
    expect(link).toHaveAttribute('href', '/');

    fireEvent.click(link);

    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('falls back to home on a direct entry with no previous page', () => {
    setHistoryLength(1);
    render(<LegalBackLink />);

    fireEvent.click(screen.getByRole('link', { name: /Back to previous page/i }));

    expect(mockBack).not.toHaveBeenCalled();
  });
});
