import { IMPORT_PLATFORMS, type ImportPlatform } from '@/lib/reviewImport';

/** A parsed block, ready to become a Review rows after the owner checks it. */
export interface ParsedPastedReview {
  guestName: string;
  guestLocation: string;
  rating: number;
  comment: string;
  visitDate: string;
  originalPlatform: ImportPlatform;
}

export interface PasteParseResult {
  reviews: ParsedPastedReview[];
  /** Lines that looked like a header but had no usable body. */
  skipped: number;
}

const MONTHS: Record<string, number> = {
  january: 1, jan: 1, januar: 1, januari: 1,
  february: 2, feb: 2, februar: 2, februari: 2,
  march: 3, mar: 3, marz: 3, maart: 3,
  april: 4, apr: 4,
  may: 5, mai: 5, mei: 5,
  june: 6, jun: 6, juni: 6,
  july: 7, jul: 7, juli: 7,
  august: 8, aug: 8, augustus: 8, aout: 8,
  september: 9, sep: 9, sept: 9, septembre: 9,
  october: 10, oct: 10, oktober: 10, octobre: 10,
  november: 11, nov: 11, novembre: 11,
  december: 12, dec: 12, dezember: 12, desember: 12, decembre: 12,
};

/** Accent-insensitive month token lookup; the review text itself is untouched. */
function monthNumber(token: string): number | undefined {
  const normalized = token
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\.$/, '');
  return MONTHS[normalized];
}

interface MonthParts {
  month: number;
  day: number;
  year: number;
}

function parseMonthParts(value: string): MonthParts | null {
  const match = value.match(
    /\b([A-Za-zÀ-ÿéèêëöüß'’]+)\.?\s+(\d{1,2})?,?\s*(\d{4})\b/
  );
  if (!match) return null;
  const month = monthNumber(match[1]);
  if (!month) return null;
  const year = Number(match[3]);
  const day = match[2] ? Number(match[2]) : 1;
  if (year < 1900 || year > 2100 || day < 1 || day > 31) return null;
  return { month, day, year };
}

function toIsoDate(parts: MonthParts): string {
  const month = String(parts.month).padStart(2, '0');
  const day = String(parts.day).padStart(2, '0');
  return `${parts.year}-${month}-${day}`;
}

const GYG_HEADER = /^(.+?)\s+[–—-]\s+(.+)$/;
const GYG_DATE = /^([A-Za-zÀ-ÿéèêëöüß'’]+ \d{1,2}, \d{4})\s*-\s*Verified booking$/i;
const AIRBNB_DATE = /^([A-Za-zÀ-ÿéèêëöüß'’]+ \d{4})$/;

/** True when this line and the next one form a GetYourGuide or Airbnb header. */
function isHeaderStart(lines: readonly string[], index: number): boolean {
  const current = lines[index]?.trim() ?? '';
  const next = lines[index + 1]?.trim() ?? '';
  if (!current || !next) return false;
  if (GYG_HEADER.test(current) && GYG_DATE.test(next)) return true;
  if (!current.includes('•') && !current.includes('- Verified') && AIRBNB_DATE.test(next)) return true;
  return false;
}

/**
 * Parse the four copy-paste shapes the owner gets from OTA listings.
 * Review bodies are joined verbatim, including non-English text and blank
 * lines — no rewriting, translating or re-punctuating.
 */
export function parseOtaReviewPaste(text: string, defaultRating: 4 | 5): PasteParseResult {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const consumed = new Set<number>();
  const reviews: ParsedPastedReview[] = [];
  let skipped = 0;

  // 1. Tripadvisor / Viator: "Month YYYY • GroupType" ... "Review of: ..."
  for (let i = 0; i < lines.length; i += 1) {
    if (consumed.has(i) || !lines[i].includes('•')) continue;
    const parts = parseMonthParts(lines[i]);
    if (!parts) continue;

    let end = -1;
    for (let j = i + 1; j < lines.length; j += 1) {
      if (/^Review of:/i.test(lines[j].trim())) {
        end = j;
        break;
      }
    }
    if (end === -1) continue;

    // GuestName → "Booked through Viator" → Title → Month line
    let nameIndex = i - 2;
    if (/booked through viator/i.test(lines[i - 2] ?? '')) nameIndex = i - 3;
    const guestName = (lines[nameIndex] ?? '').trim();
    const comment = lines.slice(i + 1, end).join('\n').trim();
    if (nameIndex < 0 || !guestName || comment.length < 20) {
      skipped += 1;
      continue;
    }

    const isViator = lines
      .slice(nameIndex, i)
      .some((line) => /booked through viator/i.test(line));
    reviews.push({
      guestName,
      guestLocation: 'Not specified',
      rating: defaultRating,
      comment,
      visitDate: toIsoDate(parts),
      originalPlatform: isViator ? 'Viator' : 'Tripadvisor',
    });
    for (let k = nameIndex; k <= end; k += 1) consumed.add(k);
  }

  // 2. GetYourGuide and Airbnb: header on two lines, then the review body.
  for (let i = 0; i < lines.length; i += 1) {
    if (consumed.has(i) || !isHeaderStart(lines, i)) continue;

    const current = lines[i].trim();
    const next = lines[i + 1].trim();
    const gygName = GYG_HEADER.exec(current);
    const gygDate = GYG_DATE.exec(next);
    const airbnbDate = AIRBNB_DATE.exec(next);
    const dateParts = parseMonthParts(next);
    if (!dateParts) continue;

    let end = i + 2;
    while (end < lines.length) {
      if (isHeaderStart(lines, end)) break;
      const line = lines[end].trim();
      if (!line && (!lines[end + 1]?.trim() || isHeaderStart(lines, end + 1))) break;
      end += 1;
    }
    const comment = lines.slice(i + 2, end).join('\n').trim();

    if (comment.length < 20) {
      skipped += 1;
      continue;
    }

    if (gygName && gygDate) {
      reviews.push({
        guestName: gygName[1].trim(),
        guestLocation: gygName[2].trim(),
        rating: defaultRating,
        comment,
        visitDate: toIsoDate(dateParts),
        originalPlatform: 'GetYourGuide',
      });
    } else if (airbnbDate) {
      reviews.push({
        guestName: current,
        guestLocation: 'Not specified',
        rating: defaultRating,
        comment,
        visitDate: toIsoDate(dateParts),
        originalPlatform: 'Airbnb',
      });
    }
    for (let k = i; k < end; k += 1) consumed.add(k);
  }

  // Defensive: a parsed platform must always be one the importer accepts.
  const reviewsWithValidPlatform = reviews.filter((review) =>
    (IMPORT_PLATFORMS as readonly string[]).includes(review.originalPlatform)
  );

  return { reviews: reviewsWithValidPlatform, skipped };
}
