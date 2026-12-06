import { parseOtaReviewPaste } from './reviewPasteParser';

describe('parseOtaReviewPaste', () => {
  it('parses a Viator block with the verbatim body intact', () => {
    const paste = `Sofie de Vries
"Booked through Viator"
Sunrise Mount Batur Trek
August 2024 • Couple
De gids was fantastisch en de zonsopgang was onvergetelijk.
We hadden een geweldige dag, bedankt voor alles!
Review of: Mount Batur Sunrise Trek`;

    const { reviews, skipped } = parseOtaReviewPaste(paste, 4);
    expect(skipped).toBe(0);
    expect(reviews).toEqual([
      {
        guestName: 'Sofie de Vries',
        guestLocation: 'Not specified',
        rating: 4,
        comment:
          'De gids was fantastisch en de zonsopgang was onvergetelijk.\nWe hadden een geweldige dag, bedankt voor alles!',
        visitDate: '2024-08-01',
        originalPlatform: 'Viator',
      },
    ]);
  });

  it('parses a Tripadvisor block without the Viator marker', () => {
    const paste = `James Carter
Ayung River Rafting
July 2023 • Family
The crew was professional and the river was excellent for first timers.
Review of: Ayung River Rafting`;

    const [review] = parseOtaReviewPaste(paste, 5).reviews;
    expect(review).toMatchObject({
      guestName: 'James Carter',
      originalPlatform: 'Tripadvisor',
      visitDate: '2023-07-01',
      rating: 5,
    });
  });

  it('parses the GetYourGuide name – country + verified booking shape', () => {
    const paste = `Amanda – United States
August 26, 2024 - Verified booking
Amanda was our guide and she made the whole morning feel easy.
The views were even better than the photos.

Liam – United Kingdom
September 2, 2024 - Verified booking
Great value and a very patient driver. Highly recommended.`;

    const { reviews } = parseOtaReviewPaste(paste, 5);
    expect(reviews).toHaveLength(2);
    expect(reviews[0]).toMatchObject({
      guestName: 'Amanda',
      guestLocation: 'United States',
      originalPlatform: 'GetYourGuide',
      visitDate: '2024-08-26',
    });
    expect(reviews[1]).toMatchObject({
      guestName: 'Liam',
      guestLocation: 'United Kingdom',
      visitDate: '2024-09-02',
    });
    expect(reviews[0].comment).toBe(
      'Amanda was our guide and she made the whole morning feel easy.\nThe views were even better than the photos.'
    );
  });

  it('parses Airbnb Experiences name + month + body blocks', () => {
    const paste = `Marta Novak
September 2025
Our host was wonderful and the rice terraces were quiet and beautiful.

Yulia Hartono
October 2025
Ein wunderbarer Ausflug mit einem sehr freundlichen Guide.`;

    const { reviews } = parseOtaReviewPaste(paste, 4);
    expect(reviews).toHaveLength(2);
    expect(reviews[0]).toMatchObject({
      guestName: 'Marta Novak',
      originalPlatform: 'Airbnb',
      visitDate: '2025-09-01',
      rating: 4,
    });
    expect(reviews[1]).toMatchObject({
      guestName: 'Yulia Hartono',
      visitDate: '2025-10-01',
      originalPlatform: 'Airbnb',
    });
    expect(reviews[1].comment).toBe('Ein wunderbarer Ausflug mit einem sehr freundlichen Guide.');
  });

  it('parses mixed OTA formats in one paste', () => {
    const paste = `Sofie de Vries
"Booked through Viator"
Sunrise Trek
August 2024 • Couple
Een geweldige ervaring met een fantastische gids.
Review of: Sunrise Trek

Amanda – United States
August 26, 2024 - Verified booking
The guide was excellent and the views were unreal.

Marta Novak
September 2025
Wonderful host and a quiet, beautiful route.`;

    const { reviews } = parseOtaReviewPaste(paste, 5);
    expect(reviews.map((review) => review.originalPlatform)).toEqual([
      'Viator',
      'GetYourGuide',
      'Airbnb',
    ]);
  });
});
