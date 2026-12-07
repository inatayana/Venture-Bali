/**
 * Public-facing brand strings used by metadata, structured data, emails and
 * the UI. `baliwild.com` is the canonical domain; `NEXT_PUBLIC_APP_URL` must
 * point at it in production.
 */
export const BRAND_NAME = 'BaliWild';
export const BRAND_LEGAL_NAME = 'BaliWild Adventures';
export const BRAND_PROVIDER_NAME = 'PT Natayana Bali Tours';
export const BRAND_DOMAIN = 'baliwild.com';
export const BRAND_TAGLINE = 'Own the wild.';
export const BRAND_TITLE = 'BaliWild Adventures - Own the wild';
export const BRAND_EDITORIAL_AUTHOR = 'BaliWild Editorial Team';
export const BRAND_EMAIL_HELLO = 'hello@baliwild.com';
export const BRAND_EMAIL_BOOKING = 'booking@baliwild.com';
export const BRAND_EMAIL_SUPPORT = 'support@baliwild.com';
export const BRAND_EMAIL_PARTNERS = 'partners@baliwild.com';
export const BRAND_EMAIL_B2B = 'b2b@baliwild.com';

/** Ubud operations WhatsApp — the one public concierge number. */
export const BRAND_WHATSAPP_NUMBER = '6285117321388';
export const BRAND_WHATSAPP_URL = `https://wa.me/${BRAND_WHATSAPP_NUMBER}`;

/** Builds a wa.me deep link with an optional prefilled message. */
export function brandWhatsappUrl(message?: string): string {
  return message
    ? `${BRAND_WHATSAPP_URL}?text=${encodeURIComponent(message)}`
    : BRAND_WHATSAPP_URL;
}
export const BRAND_SOCIALS = {
  instagram: 'https://www.instagram.com/baliwildadventures/',
  tiktok: 'https://www.tiktok.com/@baliwildadventures',
  youtube: 'https://www.youtube.com/@BaliWildAdventures',
  facebook: 'https://www.facebook.com/BaliWildAdventures',
} as const;
export const BRAND_DESCRIPTION =
  'Raw Bali adventure, booked in minutes. ATV, rafting, tubing and trekking with licensed local operators — instant confirmation and free reschedule up to 24 hours before.';
export const BRAND_SHORT_DESCRIPTION =
  'Book Bali ATV, rafting, tubing and trekking with licensed local operators. Instant confirmation and free reschedule up to 24h before.';
export const BRAND_ADDRESS = {
  locality: 'Ubud',
  region: 'Gianyar',
  region2: 'Bali',
  country: 'ID',
} as const;
