'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface LegalBackLinkProps {
  label?: string;
  /** Used only when there is no previous page in this session. */
  fallbackHref?: string;
}

/**
 * Back link for legal pages. When the visitor arrived from another page, it
 * calls router.back() so they return to the exact previous position (Next's
 * App Router restores scroll on history navigation). Direct entries fall back
 * to the home page instead of leaving the site.
 */
export function LegalBackLink({
  label = '← Back to previous page',
  fallbackHref = '/',
}: LegalBackLinkProps) {
  const router = useRouter();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    setCanGoBack(window.history.length > 1);
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!canGoBack) return; // let the Link navigate to the fallback route
    event.preventDefault();
    router.back();
  };

  return (
    <Link
      href={fallbackHref}
      onClick={handleClick}
      className="text-sm text-neutral-500 underline hover:text-brand-ink"
    >
      {label}
    </Link>
  );
}
