import { render, screen } from '@testing-library/react';
import PrivacyPage from './page';
import { PRIVACY_SECTIONS, PRIVACY_VERSION } from '@/lib/legal';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: jest.fn() }),
}));

describe('PrivacyPage', () => {
  it('uses the same legal-page shell as /terms', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeInTheDocument();
    expect(screen.getByText(`Version ${PRIVACY_VERSION}`)).toBeInTheDocument();
    expect(screen.getByText(`Last updated: ${PRIVACY_VERSION}`)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Back to previous page/i })
    ).toBeInTheDocument();
  });

  it('renders every privacy section from the shared legal source', () => {
    render(<PrivacyPage />);

    for (const section of PRIVACY_SECTIONS) {
      expect(screen.getByRole('heading', { name: section.title })).toBeInTheDocument();
      for (const paragraph of section.body) {
        expect(screen.getByText(paragraph)).toBeInTheDocument();
      }
    }
  });

  it('keeps the counsel-review disclaimer', () => {
    render(<PrivacyPage />);
    expect(screen.getByText(/reviewed by Indonesian counsel/i)).toBeInTheDocument();
  });
});
