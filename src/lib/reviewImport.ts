import type { Prisma } from '@prisma/client';
import { z } from 'zod';

/** Owner accounts BaliWild genuinely operates. Labels match the admin dropdown. */
export const IMPORT_PLATFORMS = ['Viator', 'GetYourGuide', 'Tripadvisor', 'Airbnb'] as const;
export type ImportPlatform = (typeof IMPORT_PLATFORMS)[number];

type StoredImportPlatform = 'VIATOR' | 'GET_YOUR_GUIDE' | 'TRIPADVISOR' | 'AIRBNB';

const STORED_PLATFORM: Record<ImportPlatform, StoredImportPlatform> = {
  Viator: 'VIATOR',
  GetYourGuide: 'GET_YOUR_GUIDE',
  Tripadvisor: 'TRIPADVISOR',
  Airbnb: 'AIRBNB',
};

const DISPLAY_PLATFORM: Record<string, ImportPlatform> = {
  VIATOR: 'Viator',
  GET_YOUR_GUIDE: 'GetYourGuide',
  TRIPADVISOR: 'Tripadvisor',
  AIRBNB: 'Airbnb',
};

/** Convert a dropdown label to the stored enum value. */
export function toStoredPlatform(platform: ImportPlatform): StoredImportPlatform {
  return STORED_PLATFORM[platform];
}

/** Convert a stored enum value back to the honest badge label. */
export function toDisplayPlatform(value: string | null | undefined): ImportPlatform | undefined {
  return value ? DISPLAY_PLATFORM[value] : undefined;
}

const visitDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD for the visit date')
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()), 'Invalid visit date');

/** One genuine review copied from an OTA account the owner controls. */
export const importedReviewInputSchema = z.object({
  ventureId: z.string().min(1, 'Select a product'),
  guestName: z.string().trim().min(1, 'Enter the guest name').max(60, 'Keep the name under 60 characters'),
  guestLocation: z
    .string()
    .trim()
    .min(1, 'Enter the guest location')
    .max(80, 'Keep the location under 80 characters'),
  rating: z.number().int().min(1, 'Pick a rating from 1 to 5').max(5),
  comment: z
    .string()
    .trim()
    .min(20, 'Tell us a little more (at least 20 characters)')
    .max(500, 'Keep it under 500 characters'),
  visitDate: visitDateSchema,
  originalPlatform: z.enum(IMPORT_PLATFORMS),
});

export const reviewImportPayloadSchema = z.object({
  reviews: z.array(importedReviewInputSchema).min(1, 'Add at least one review').max(20, 'Import up to 20 reviews at once'),
});

export type ImportedReviewInput = z.infer<typeof importedReviewInputSchema>;

/**
 * Average the product would show once a draft batch is published.
 * `existingAverage` is the average of already approved reviews (0 when none).
 */
export function projectedAverage(
  existingAverage: number,
  existingCount: number,
  addedRatings: readonly number[]
): number {
  const total = existingCount + addedRatings.length;
  if (total === 0) return 0;
  const sum = existingAverage * existingCount + addedRatings.reduce((total, rating) => total + rating, 0);
  return Math.round((sum / total) * 10) / 10;
}

/**
 * Non-blocking guidance: an all-5★ set of five or more reviews reads as
 * manufactured. Remind the owner to include real constructive 4★ reviews if
 * they exist — never to invent one.
 */
export function ratingMixReminder(
  existingAverage: number,
  existingCount: number,
  addedRatings: readonly number[]
): string | null {
  const total = existingCount + addedRatings.length;
  if (total < 5) return null;
  if (projectedAverage(existingAverage, existingCount, addedRatings) < 4.95) return null;
  return (
    `This set averages ${projectedAverage(existingAverage, existingCount, addedRatings).toFixed(2)}★ ` +
    `across ${total} reviews. Aim for a natural 4.8★–4.9★ mix: if 1–2 genuine constructive ` +
    `4★ reviews exist on your OTA account, include them too — never invent one.`
  );
}

/** Recalculate a product's stored rating from its remaining approved reviews. */
export async function recalculateVentureRating(
  tx: Prisma.TransactionClient,
  ventureId: string
): Promise<{ rating: number; reviewCount: number }> {
  const reviews = await tx.review.findMany({
    where: { ventureId, isApproved: true },
    select: { rating: true },
  });
  const rating =
    reviews.length === 0
      ? 0
      : Math.round(
          (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10
        ) / 10;

  await tx.venture.update({ where: { id: ventureId }, data: { rating } });
  return { rating, reviewCount: reviews.length };
}
