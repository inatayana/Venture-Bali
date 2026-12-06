import { Globe } from 'lucide-react';

export interface SerpPreviewProps {
  title: string;
  metaDescription: string;
  slug: string;
  baseUrl?: string;
  ogImage?: string;
  siteName?: string;
}

function displayUrl(slug: string): string {
  return `baliwild.com › blog › ${slug || 'your-article-slug'}`;
}

/**
 * Google-style desktop result + social card preview. Purely presentational so
 * the author sees exactly how the title/description will read before publishing.
 */
export function SerpPreview({
  title,
  metaDescription,
  slug,
  baseUrl = 'https://baliwild.com',
  ogImage,
  siteName = 'BaliWild',
}: SerpPreviewProps) {
  const safeTitle = title || 'Your article title will appear here';
  const safeDesc =
    metaDescription ||
    'Your meta description will appear here. Aim for 120-155 characters so it is not truncated in search results.';

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
          Google search preview
        </p>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-white/10">
            <Globe className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-neutral-900 dark:text-white">{siteName}</p>
            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">{displayUrl(slug)}</p>
          </div>
        </div>
        <p className="mt-2 line-clamp-2 text-base leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
          {safeTitle}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-neutral-700 dark:text-neutral-300">{safeDesc}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-neutral-900">
        <p className="border-b border-neutral-100 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400 dark:border-white/10">
          Social card preview
        </p>
        {ogImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ogImage} alt="" className="aspect-[1.91/1] w-full object-cover" />
        ) : (
          <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-neutral-100 text-xs text-neutral-400 dark:bg-white/5">
            No social image set (falls back to the site default)
          </div>
        )}
        <div className="p-4">
          <p className="text-xs font-medium text-neutral-900 dark:text-white">{safeTitle}</p>
          <p className="mt-1 line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">{safeDesc}</p>
          <p className="mt-2 text-[11px] text-neutral-400">{baseUrl.replace(/^https?:\/\//, '')}</p>
        </div>
      </div>
    </div>
  );
}