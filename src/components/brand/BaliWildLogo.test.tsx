import { render, screen } from '@testing-library/react';
import { BaliWildLogo } from './BaliWildLogo';

describe('BaliWildLogo', () => {
  it('light mode: BALI ink, WILD white-on-yellow, dead-centre', () => {
    render(<BaliWildLogo size="md" />);

    const bali = screen.getByText(/^BALI$/);
    const wild = screen.getByText(/^WILD$/);

    // BALI adapts: ink in light, white in dark.
    expect(bali.className).toContain('text-[#111827]');
    expect(bali.className).toContain('dark:text-[#FFFFFF]');

    // WILD badge: yellow block, white text in light, ink in dark.
    expect(wild.className).toContain('bg-[#FACC15]');
    expect(wild.className).toContain('text-[#FFFFFF]');
    expect(wild.className).toContain('dark:text-[#0F1115]');

    // Dead-centre alignment inside the badge.
    expect(wild.className).toContain('inline-flex');
    expect(wild.className).toContain('items-center');
    expect(wild.className).toContain('justify-center');
    expect(wild.className).toContain('leading-none');
  });

  it('forceDark: BALI white, WILD ink-on-yellow (no dark: variants)', () => {
    render(<BaliWildLogo size="md" forceDark />);

    const bali = screen.getByText(/^BALI$/);
    const wild = screen.getByText(/^WILD$/);

    expect(bali.className).toContain('text-[#FFFFFF]');
    expect(bali.className).not.toContain('text-[#111827]');

    expect(wild.className).toContain('bg-[#FACC15]');
    expect(wild.className).toContain('text-[#0F1115]');
    expect(wild.className).not.toContain('dark:text-[#0F1115]');
    expect(wild.className).toContain('justify-center');
  });

  it('supports size variants', () => {
    const { container } = render(<BaliWildLogo size="lg" />);
    expect(container.firstElementChild?.className).toContain('text-3xl');
  });
});