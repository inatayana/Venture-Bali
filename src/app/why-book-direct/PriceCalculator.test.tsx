import { fireEvent, render, screen } from '@testing-library/react';
import { PriceCalculator } from './PriceCalculator';
import { formatCurrency } from '@/lib/fx';
import type { PriceTier } from '@/types/venture';

const ATV_TIERS: readonly PriceTier[] = [
  { minPax: 1, maxPax: 1, pricePerPax: 550000 },
  { minPax: 2, maxPax: 2, pricePerPax: 450000 },
  { minPax: 3, maxPax: 4, pricePerPax: 420000 },
  { minPax: 5, maxPax: 10, pricePerPax: 380000 },
];

describe('PriceCalculator — commission deducted from the guest price', () => {
  it('never adds commission on top: guest pays the same everywhere, Bali keeps less via OTAs', () => {
    const { container } = render(
      <PriceCalculator basePriceIdr={400000} listPriceIdr={500000} activityName="Test ATV" />
    );

    // 2 travellers × Rp 400.000 — identical for every platform.
    expect(screen.getAllByText('Rp 800.000').length).toBeGreaterThanOrEqual(5);
    // GetYourGuide 30% → Rp 240.000 fee, Rp 560.000 stays in Bali.
    expect(screen.getAllByText('Rp 560.000').length).toBeGreaterThanOrEqual(2);
    expect(container).toHaveTextContent('−Rp 240.000');
    expect(screen.getByText(/more of your payment stays in Bali/i)).toBeInTheDocument();
    expect(screen.getByText(/list price Rp 500\.000/i)).toBeInTheDocument();
  });

  it('uses the official FX config rate (16.000) for the USD view', () => {
    render(<PriceCalculator basePriceIdr={400000} activityName="Test ATV" />);

    fireEvent.click(screen.getByRole('button', { name: '≈ USD' }));

    expect(screen.getAllByText('$50').length).toBeGreaterThanOrEqual(5);
    expect(screen.getAllByText('$35').length).toBeGreaterThanOrEqual(2);
  });

  it('updates every row when the traveller count changes', () => {
    render(<PriceCalculator basePriceIdr={400000} activityName="Test ATV" />);

    fireEvent.change(screen.getByLabelText(/Travellers/i), { target: { value: '3' } });

    expect(screen.getAllByText('Rp 1.200.000').length).toBeGreaterThanOrEqual(5);
    expect(screen.getAllByText('Rp 840.000').length).toBeGreaterThanOrEqual(2);
  });

  it('renders mobile comparison cards alongside the desktop table', () => {
    const { container } = render(
      <PriceCalculator basePriceIdr={400000} activityName="Test ATV" />
    );

    expect(container.querySelector('[aria-label="Price comparison cards"]')).not.toBeNull();
    expect(container.querySelector('table')).not.toBeNull();
  });
});

describe('PriceCalculator — real catalogue group-size tiers', () => {
  it.each([
    [1, 550000, 385000],
    [2, 900000, 630000],
    [3, 1260000, 882000],
    [5, 1900000, 1330000],
  ])(
    'uses the exact %i-traveller tier (not priceIdr × pax)',
    (pax, expectedTotal, expectedStaysInBali) => {
      render(
        <PriceCalculator
          basePriceIdr={800000}
          priceTiers={ATV_TIERS}
          activityName="Tiered ATV"
        />
      );

      fireEvent.change(screen.getByLabelText(/Travellers/i), {
        target: { value: String(pax) },
      });

      // Total is identical on every platform; the 30% OTA fee is deducted from it.
      expect(screen.getAllByText(formatCurrency(expectedTotal, 'IDR')).length).toBeGreaterThanOrEqual(5);
      expect(screen.getAllByText(formatCurrency(expectedStaysInBali, 'IDR')).length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText(/Catalogue group-size tier:/i)).toHaveTextContent(
        formatCurrency(expectedTotal / pax, 'IDR')
      );
    }
  );

  it('falls back to priceIdr × pax when tiers are absent', () => {
    render(<PriceCalculator basePriceIdr={400000} activityName="No tiers ATV" />);

    fireEvent.change(screen.getByLabelText(/Travellers/i), { target: { value: '3' } });

    expect(screen.getAllByText('Rp 1.200.000').length).toBeGreaterThanOrEqual(5);
    expect(screen.getByText(/standard from-price fallback/i)).toBeInTheDocument();
  });
});
