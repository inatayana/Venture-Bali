'use client';

import Link from 'next/link';
import { BrandWordmark } from '@/components/layout/BrandWordmark';
import { DesktopNavMenu } from '@/components/layout/DesktopNavMenu';
import { HeaderSearchPill } from '@/components/layout/HeaderSearchPill';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';

/**
 * The ONE desktop (md+) header shared by every public page.
 *
 * DOM, classes, height and content are intentionally identical everywhere:
 * logo · 3-segment search pill · theme toggle · burger menu. Page titles and
 * back/home navigation live in <main> (DesktopBreadcrumb), never in this
 * header. Mobile (<md) chrome stays owned by each page.
 *
 * It is ALWAYS pinned to the top of the viewport. A hide-on-scroll transform
 * used to detach it from `top-0` and let it overlap lower sections (notably
 * the /why-book-direct FAQ), so the transform has been removed by design.
 */
export function GlobalDesktopHeader() {
  return (
    <header
      role="banner"
      className="sticky top-0 z-50 hidden border-b border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95 md:block"
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-10">
        <Link href="/" aria-label="BaliWild home" className="shrink-0">
          <BrandWordmark className="text-2xl" />
        </Link>

        <HeaderSearchPill />

        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitcher />
          <DesktopNavMenu />
        </div>
      </div>
    </header>
  );
}
