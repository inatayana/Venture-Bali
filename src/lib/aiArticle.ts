/**
 * BaliWild — AI article assist (Fase 2)
 * -------------------------------------
 * Produces an outline and a draft for the human author. Nothing here writes to
 * the database and nothing auto-publishes: the output is handed to the editor,
 * which runs the shared validator and saves as DRAFT.
 *
 * Guardrails (AGENTS.md §9): no brand name, no vendor/partner, no invented
 * reviews/urgency, no "best/cheapest/free", no emoji.
 */

import { generateJson, getLastFailure, isGeminiConfigured } from '@/lib/gemini';
import { MEGA_CATEGORIES } from '@/lib/taxonomy';

export interface AiArticleRequest {
  title: string;
  primaryKeyword: string;
  category: string;
  destination?: string;
  audience?: string;
  angle?: string;
  intent?: string;
  language?: 'en' | 'id';
}

export interface AiOutline {
  outline: string[];
}

export interface AiDraft {
  content: string;
  metaDescription: string;
  keywords: string[];
  tags: string[];
}

export interface AiArticleResult<T> {
  data: T | null;
  rejection: string | null;
}

const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F1E6}-\u{1F1FF}]/gu;

function clean(value: string): string {
  return value.replace(EMOJI_PATTERN, '').replace(/baliwild/gi, '').replace(/[ \t]{2,}/g, ' ').trim();
}

function baseRequest(request: AiArticleRequest): string {
  const language = request.language === 'id' ? 'Bahasa Indonesia' : 'English';
  return `Article brief:
Title (use exactly): ${request.title}
Primary keyword: ${request.primaryKeyword}
Category: ${request.category}
${request.destination ? `Destination: ${request.destination}\n` : ''}${request.audience ? `Audience: ${request.audience}\n` : ''}${request.angle ? `Angle: ${request.angle}\n` : ''}${request.intent ? `Search intent: ${request.intent}\n` : ''}Language: ${language}

House rules:
- Use only these categories: ${MEGA_CATEGORIES.join(', ')}.
- Never mention the brand "BaliWild".
- Never name a specific operator, partner or vendor.
- Never use "Best", "Cheapest", "Discount" or "Free" to describe a product.
- Never use emoji.
- Be specific and practical; no generic filler.`;
}

function failureRejection(fallback: string): string {
  const failure = getLastFailure();
  if (failure?.quotaExceeded) {
    return 'The Gemini free tier quota is exhausted. Wait for the reset or upgrade the plan, then try again.';
  }
  return failure?.message ?? fallback;
}

/** Generate an editable H2/H3 outline. */
export async function generateArticleOutline(request: AiArticleRequest): Promise<AiArticleResult<AiOutline>> {
  if (!isGeminiConfigured()) {
    return { data: null, rejection: 'Gemini is not configured. Set GEMINI_API_KEY to use the AI outline.' };
  }

  const result = await generateJson<unknown>(
    `${baseRequest(request)}

Return JSON only: { "outline": ["## Heading", "## Heading", ...] } with 5 to 8 markdown headings.`
  );

  if (!result) return { data: null, rejection: failureRejection('Gemini did not return a usable outline.') };

  const rows = (result as { outline?: unknown }).outline;
  const outline = Array.isArray(rows)
    ? rows.filter((item): item is string => typeof item === 'string').map(clean).filter(Boolean).slice(0, 12)
    : [];

  if (outline.length === 0) return { data: null, rejection: 'The outline was empty. Try again.' };
  return { data: { outline }, rejection: null };
}

/** Generate an editable draft (markdown) from the brief + outline. */
export async function generateArticleDraft(
  request: AiArticleRequest,
  outline: string[]
): Promise<AiArticleResult<AiDraft>> {
  if (!isGeminiConfigured()) {
    return { data: null, rejection: 'Gemini is not configured. Set GEMINI_API_KEY to use the AI draft.' };
  }

  const outlineBlock = outline.length > 0 ? `\n\nFollow this outline:\n${outline.join('\n')}` : '';

  const result = await generateJson<unknown>(
    `${baseRequest(request)}${outlineBlock}

Write the full article in markdown (600-900 words). Open with a paragraph that answers the search intent, use the primary keyword in the first paragraph and one subheading, and end with "## Booking options" describing meeting at the activity location and private transfer with hotel pickup.

Return JSON only: { "content": "full markdown", "metaDescription": "at most 160 characters", "keywords": ["5-10"], "tags": ["3-6"] }`,
    { temperature: 0.6, maxOutputTokens: 4096 }
  );

  if (!result) return { data: null, rejection: failureRejection('Gemini did not return a usable draft.') };

  const row = result as Record<string, unknown>;
  const content = typeof row.content === 'string' ? clean(row.content) : '';
  if (content.length < 300) return { data: null, rejection: 'The draft was too short to be useful. Try again.' };

  const metaDescription = typeof row.metaDescription === 'string' ? clean(row.metaDescription).slice(0, 160) : '';
  const keywords = Array.isArray(row.keywords)
    ? row.keywords.filter((item): item is string => typeof item === 'string').map(clean).filter(Boolean).slice(0, 10)
    : [request.primaryKeyword];
  const tags = Array.isArray(row.tags)
    ? row.tags.filter((item): item is string => typeof item === 'string').map(clean).filter(Boolean).slice(0, 6)
    : [request.category];

  return { data: { content, metaDescription, keywords, tags }, rejection: null };
}