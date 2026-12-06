import { render, screen } from '@testing-library/react';
import { BrandWordmark } from './BrandWordmark';

// BrandWordmark is a deprecated alias for the locked <BaliWildLogo />.
describe('BrandWordmark (deprecated alias)', () => {
  it('renders the locked BaliWildLogo lockup', () => {
    render(<BrandWordmark className="text-2xl" />);

    const bali = screen.getByText(/^BALI$/);
    const wild = screen.getByText(/^WILD$/);

    expect(bali.className).toContain('text-[#111827]');
    expect(wild.className).toContain('bg-[#FACC15]');
    expect(wild.className).toContain('justify-center');
  });

  it('maps inverse to forceDark (BALI white)', () => {
    render(<BrandWordmark inverse />);
    expect(screen.getByText(/^BALI$/).className).toContain('text-[#FFFFFF]');
  });
});