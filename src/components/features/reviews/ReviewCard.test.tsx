import { render, screen } from '@testing-library/react';
import { ReviewCard } from './ReviewCard';
import type { ReviewSummary } from '@/types/venture';

function review(overrides: Partial<ReviewSummary> = {}): ReviewSummary {
  return {
    id: 'rev-1',
    rating: 5,
    comment: 'The guide was patient and the sunrise view was worth every rupiah.',
    author: 'Marta',
    source: 'VERIFIED_BOOKING',
    createdAt: new Date('2026-11-20T10:00:00Z'),
    ...overrides,
  };
}

describe('ReviewCard source badges', () => {
  it('labels a paid booking as Verified booking', () => {
    render(<ReviewCard review={review()} />);
    expect(screen.getByText('Verified booking')).toBeInTheDocument();
  });

  it('labels a founding guest as Early guest', () => {
    render(<ReviewCard review={review({ source: 'FOUNDING_GUEST' })} />);
    expect(screen.getByText('Early guest')).toBeInTheDocument();
  });

  it('labels an imported review with its OTA account', () => {
    render(
      <ReviewCard
        review={review({ source: 'IMPORTED' })}
      />
    );
    expect(screen.getByText('Imported review')).toBeInTheDocument();
  });

  it('never claims a booking for an imported review without platform data', () => {
    render(<ReviewCard review={review({ source: 'IMPORTED' })} />);
    expect(screen.getByText('Imported review')).toBeInTheDocument();
    expect(screen.queryByText('Verified booking')).not.toBeInTheDocument();
  });
});
