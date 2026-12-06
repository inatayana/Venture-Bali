import {
  getGroundingContext,
  buildPersonaPrompt,
  buildSystemPrompt,
  needsHumanHandoff,
  humanHandoffReply,
  HUMAN_SUPPORT_WHATSAPP,
} from './agentGrounding';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    venture: { findMany: jest.fn() },
    article: { findMany: jest.fn() },
  },
}));

const ventureFindMany = prisma.venture.findMany as jest.Mock;
const articleFindMany = prisma.article.findMany as jest.Mock;

const ACTIVE_ROW = {
  id: 'v1',
  slug: 'ubud-atv-ride',
  title: 'Ubud ATV Ride',
  category: 'ATV',
  duration: '5 hours',
  minAge: 12,
  location: { name: 'Ubud' },
  variants: [
    { fulfillmentMode: 'SELF_DRIVE', priceTiers: [{ pricePerPax: 450_000 }] },
    { fulfillmentMode: 'PRIVATE_TRANSFER', priceTiers: [{ pricePerPax: 650_000 }] },
  ],
  // A vendor field must never leak into the grounding.
  vendor: { name: 'Secret Local Vendor', phone: '+6280000000' },
};

beforeEach(() => {
  jest.clearAllMocks();
  ventureFindMany.mockResolvedValue([ACTIVE_ROW]);
  articleFindMany.mockResolvedValue([{ slug: 'ubud-atv-guide', title: { en: 'Ubud ATV Guide' } }]);
});

describe('getGroundingContext (live, active-only, vendor-masked)', () => {
  it('grounds on active experiences with real price, duration, modes and age', async () => {
    const context = await getGroundingContext();

    expect(ventureFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isAvailable: true } })
    );
    expect(context).toContain('Ubud ATV Ride');
    expect(context).toContain('from Rp450.000');
    expect(context).toContain('5 hours');
    expect(context).toContain('Self-Drive');
    expect(context).toContain('Private Transfer');
    expect(context).toContain('min age 12');
    expect(context).toContain('/experiences/v1/ubud-atv-ride');
  });

  it('adds editorial guides and feature facts (OTP, booking modes, handoff)', async () => {
    const context = await getGroundingContext();
    expect(context).toContain('/adventures');
    expect(context).toContain('/blog/ubud-atv-guide');
    expect(context).toContain('Email + WhatsApp OTP');
    expect(context).toContain('Shared Transfer');
    expect(context).toContain(HUMAN_SUPPORT_WHATSAPP);
  });

  it('never leaks a vendor name or contact (vendor masking)', async () => {
    const context = await getGroundingContext();
    expect(context).not.toContain('Secret Local Vendor');
    expect(context).not.toContain('+6280000000');
  });

  it('degrades to the offline catalogue when the DB is unreachable', async () => {
    ventureFindMany.mockRejectedValueOnce(new Error('db down'));
    const context = await getGroundingContext();
    expect(context).toContain('LIVE CATALOGUE');
    expect(context).toContain('EDITORIAL GUIDES');
  });
});

describe('persona (bilingual EN/ID host tone)', () => {
  it('represents the brand as BaliWild / PT Natayana Bali Tours', () => {
    expect(buildPersonaPrompt('en')).toContain('PT Natayana Bali Tours');
    expect(buildPersonaPrompt('id')).toContain('PT Natayana Bali Tours');
  });

  it('produces distinct EN and ID personas', () => {
    expect(buildPersonaPrompt('en')).not.toBe(buildPersonaPrompt('id'));
    expect(buildPersonaPrompt('id')).toMatch(/Anda|Bali/);
  });

  it('keeps the quote-only honesty rule in the persona', () => {
    expect(buildPersonaPrompt('en')).toContain('QUOTE ONLY');
  });

  it('builds a system prompt from persona + grounding', () => {
    const prompt = buildSystemPrompt('LIVE CATALOGUE ...', 'en');
    expect(prompt).toContain('PT Natayana Bali Tours');
    expect(prompt).toContain('LIVE CATALOGUE ...');
  });
});

describe('needsHumanHandoff (human local support triggers)', () => {
  it.each([
    'I need a custom group of 20 people',
    'urgent same-day reschedule please',
    'I want to complain about my refund',
    'this is a refund dispute',
  ])('routes "%s" to a human', (message) => {
    expect(needsHumanHandoff(message)).toBe(true);
  });

  it.each(['what is the price for 2 people', 'hello there', 'is rafting available tomorrow'])(
    'does not route normal message "%s" to a human',
    (message) => {
      expect(needsHumanHandoff(message)).toBe(false);
    }
  );

  it('gives a bilingual handoff reply with the support number', () => {
    expect(humanHandoffReply('en')).toContain(HUMAN_SUPPORT_WHATSAPP);
    expect(humanHandoffReply('id')).toContain(HUMAN_SUPPORT_WHATSAPP);
  });
});