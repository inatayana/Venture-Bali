/**
 * BaliWild — Shared SEO content validator
 * ---------------------------------------
 * ONE validator used by the manual wizard, the AI-assisted wizard and the
 * catalogue audit, so a rule can never pass in one surface and fail in another.
 *
 * Guardrails (AGENTS.md §9): 9 mega categories only, Product Title Constitution,
 * no invented reviews/urgency, no brand name in titles/slugs, no emoji.
 */

import { isAllowedCategory } from '@/lib/taxonomy';
import {
  isVentureSlugValid,
  validateVentureTitle,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from '@/lib/titleValidator';

export type SeoCheckLevel = 'critical' | 'warning' | 'info';

export interface SeoCheck {
  field: string;
  ok: boolean;
  level: SeoCheckLevel;
  message: string;
}

export interface SeoValidationInput {
  title: string;
  primaryKeyword: string;
  slug: string;
  metaDescription: string;
  category: string;
  content: string;
  /** Optional short summary; recommended for cards and social. */
  excerpt?: string;
  /** Optional list of cited source URLs. */
  sourceUrls?: string[];
}

export interface SeoValidationResult {
  /** 0-100, share of checks that passed. */
  score: number;
  checks: SeoCheck[];
  errors: string[];
  warnings: string[];
  wordCount: number;
  readingTime: number;
  keywordInFirst25: boolean;
}

export const META_MIN_LENGTH = 120;
export const META_MAX_LENGTH = 155;
export const MIN_WORD_COUNT = 300;

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F1E6}-\u{1F1FF}]/u;
const BRAND_PATTERN = /baliwild/i;

/** Reading time in minutes (200 wpm), minimum 1. */
export function readingTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** True when the keyword appears within the first 25 characters of the title. */
export function keywordInFirst25(title: string, keyword: string): boolean {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return false;
  return title.slice(0, 25).toLowerCase().includes(needle);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate an article draft. Pure and deterministic — safe to call on every
 * keystroke in the wizard and from the audit.
 */
export function validateSeoContent(input: SeoValidationInput): SeoValidationResult {
  const title = input.title.trim();
  const meta = input.metaDescription.trim();
  const content = input.content.trim();
  const wordCount = content ? content.split(/\s+/).filter(Boolean).length : 0;
  const keywordFirst = keywordInFirst25(title, input.primaryKeyword);

  const checks: SeoCheck[] = [];
  const add = (field: string, ok: boolean, level: SeoCheckLevel, message: string) => {
    checks.push({ field, ok, level, message: ok ? '' : message });
  };

  // Title constitution (length, keyword window, Title Case, separators, emoji…).
  const titleCheck = validateVentureTitle({
    title,
    primaryKeyword: input.primaryKeyword,
  });
  add('title', titleCheck.valid, 'critical', titleCheck.errors.join(' '));
  add(
    'title.length',
    title.length >= TITLE_MIN_LENGTH && title.length <= TITLE_MAX_LENGTH,
    'critical',
    `Title must be ${TITLE_MIN_LENGTH}-${TITLE_MAX_LENGTH} characters (currently ${title.length}).`
  );

  // Meta description.
  add('metaDescription', meta.length > 0, 'critical', 'Meta description is empty.');
  add(
    'metaDescription.length',
    meta.length >= META_MIN_LENGTH && meta.length <= META_MAX_LENGTH,
    'warning',
    `Meta description should be ${META_MIN_LENGTH}-${META_MAX_LENGTH} characters (currently ${meta.length}).`
  );

  // Slug.
  add('slug', isVentureSlugValid(input.slug), 'critical', 'Slug must be lowercase-hyphen and must not contain the brand name.');

  // Category guardrail.
  add('category', isAllowedCategory(input.category), 'critical', `"${input.category}" is not one of the 9 adventure mega categories.`);

  // Keyword in first 25.
  add(
    'keywordFirst25',
    keywordFirst,
    'warning',
    `Primary keyword "${input.primaryKeyword}" must appear within the first 25 characters of the title.`
  );

  // Content depth.
  add('content', content.length > 0, 'critical', 'Article content is empty.');
  add(
    'content.wordCount',
    wordCount >= MIN_WORD_COUNT,
    'warning',
    `Article is short (${wordCount} words); aim for at least ${MIN_WORD_COUNT}.`
  );

  // No emoji in the body.
  add('content.emoji', !EMOJI_PATTERN.test(content), 'critical', 'Article content must not contain emoji.');

  // No brand name in title or body.
  add('brand.title', !BRAND_PATTERN.test(title), 'critical', 'Title must not contain the brand name.');
  add('brand.content', !BRAND_PATTERN.test(content), 'critical', 'Article content must not contain the brand name.');

  // Excerpt (optional but recommended).
  if (input.excerpt !== undefined) {
    add(
      'excerpt.length',
      input.excerpt.trim().length > 0 && input.excerpt.trim().length <= META_MAX_LENGTH,
      'info',
      `Excerpt should be 1-${META_MAX_LENGTH} characters.`
    );
  }

  // Source URLs, when provided, must be absolute http(s).
  if (input.sourceUrls && input.sourceUrls.length > 0) {
    add(
      'sourceUrls',
      input.sourceUrls.every((url) => isHttpUrl(url)),
      'warning',
      'Every cited source URL must be an absolute http(s) URL.'
    );
  }

  const passed = checks.filter((check) => check.ok).length;
  const errors = checks.filter((c) => !c.ok && c.level === 'critical').map((c) => c.message);
  const warnings = checks.filter((c) => !c.ok && c.level === 'warning').map((c) => c.message);

  return {
    score: checks.length > 0 ? Math.round((passed / checks.length) * 100) : 0,
    checks,
    errors,
    warnings,
    wordCount,
    readingTime: readingTimeMinutes(content),
    keywordInFirst25: keywordFirst,
  };
}