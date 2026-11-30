import { render } from '@testing-library/react';
import { BrandWordmark } from './BrandWordmark';

describe('BrandWordmark', () => {
  it('keeps BALI dark-on-white by default', () => {
    const { container } = render(<BrandWordmark />);
    const root = container.firstElementChild as HTMLElement;

    expect(root.className).toContain('text-brand-ink');
    expect(root.className).toContain('dark:text-white');
    expect(root.className).not.toContain('text-white ');
  });

  it('forces BALI white on a dark hero regardless of theme via inverse', () => {
    const { container } = render(<BrandWordmark inverse />);
    const root = container.firstElementChild as HTMLElement;

    expect(root.className).toContain('text-white');
    expect(root.className).not.toContain('dark:text-white');
    // WILD keeps the yellow block with ink text per BRAND_GUIDELINES §2.
    expect(root.lastElementChild?.className).toContain('bg-brand');
    expect(root.lastElementChild?.className).toContain('text-brand-ink');
  });
});
