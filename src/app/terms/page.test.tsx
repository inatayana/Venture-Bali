import { render, screen } from '@testing-library/react';
import TermsPage from './page';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: jest.fn() }),
}));

describe('TermsPage', () => {
  it('shares the previous-page back link with /privacy', () => {
    render(<TermsPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Booking terms' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Back to previous page/i })
    ).toBeInTheDocument();
  });
});
