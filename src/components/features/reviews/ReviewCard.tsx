/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatRelativeDate } from '@/lib/reviews';
import type { ReviewSummary } from '@/types/venture';

interface ReviewCardProps {
  review: ReviewSummary;
  className?: string;
}

function sourceBadge(review: { source?: string | null; originalPlatform?: string }): JSX.Element {
  const source = review.source ?? 'VERIFIED_BOOKING';
  const platform = review.originalPlatform;

  if (source === 'FOUNDING_GUEST') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-700">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Early guest
      </span>
    );
  }

  if (source === 'IMPORTED') {
    const label = platform ? `Imported review · ${platform}` : 'Imported review';
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-green-50 px-1.5 py-0.5 text-xs font-semibold text-green-700">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Verified booking
    </span>
  );
}

/** Airbnb-style review row: avatar, name, country, relative date, stars and photos. */
export function ReviewCard({ review, className }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.comment.length > 220;
  const initial = review.author.trim().charAt(0).toUpperCase() || 'G';
  const photos = review.photos?.slice(0, 3) ?? [];

  return (
    <article className={cn('space-y-2', className)}>
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/40 text-sm font-bold text-neutral-900"
          aria-hidden="true"
        >
          {initial}
        </span>

        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-semibold text-neutral-900">
            <span className="truncate">{review.author}</span>
            {sourceBadge(review)}
          </p>
          <p className="text-xs text-neutral-500">
            {[review.location ?? review.country, formatRelativeDate(review.createdAt)]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>

        <div
          className="ml-auto flex shrink-0 items-center gap-0.5"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={cn(
                'h-3.5 w-3.5',
                index < review.rating
                  ? 'fill-brand text-brand-ink dark:text-brand'
                  : 'text-neutral-200'
              )}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <p
        className={cn(
          'text-sm leading-relaxed text-neutral-700',
          !expanded && isLong && 'line-clamp-3'
        )}
      >
        {review.comment}
      </p>

      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5">
          {photos.map((photo, index) => (
            <a
              key={photo}
              href={photo}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-lg bg-neutral-100"
              aria-label={`Open guest photo ${index + 1}`}
            >
              <img
                src={photo}
                alt={`Guest photo from ${review.author}`}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </a>
          ))}
        </div>
      )}

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="text-xs font-semibold text-neutral-900 underline underline-offset-4"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  );
}
