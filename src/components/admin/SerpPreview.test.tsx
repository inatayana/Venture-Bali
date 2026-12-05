import { render, screen } from '@testing-library/react';
import { SerpPreview } from './SerpPreview';

describe('SerpPreview', () => {
  it('renders the title, description and slug in the Google preview', () => {
    render(
      <SerpPreview
        title="Ubud ATV Ride through Rice Terraces"
        metaDescription="A practical guide to the Ubud ATV ride."
        slug="ubud-atv-ride"
      />
    );
    expect(screen.getAllByText('Ubud ATV Ride through Rice Terraces').length).toBeGreaterThan(0);
    expect(screen.getAllByText('A practical guide to the Ubud ATV ride.').length).toBeGreaterThan(0);
    expect(screen.getByText(/ubud-atv-ride/)).toBeInTheDocument();
  });

  it('shows placeholders when fields are empty', () => {
    render(<SerpPreview title="" metaDescription="" slug="" />);
    expect(screen.getAllByText(/Your article title will appear here/).length).toBeGreaterThan(0);
  });
});