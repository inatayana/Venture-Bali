import { generateArticleOutline, generateArticleDraft } from './aiArticle';

jest.mock('@/lib/gemini', () => ({
  generateJson: jest.fn(),
  isGeminiConfigured: jest.fn(() => false),
  getLastFailure: jest.fn(() => null),
}));

const { generateJson, isGeminiConfigured } = jest.requireMock('@/lib/gemini') as {
  generateJson: jest.Mock;
  isGeminiConfigured: jest.Mock;
};

const request = {
  title: 'Ubud ATV Ride through Rice Terraces and Waterfalls',
  primaryKeyword: 'Ubud ATV',
  category: 'ATV',
  destination: 'Ubud',
  language: 'en' as const,
};

beforeEach(() => {
  jest.clearAllMocks();
  isGeminiConfigured.mockReturnValue(false);
});

describe('aiArticle without Gemini', () => {
  it('returns a rejection instead of inventing an outline', async () => {
    const result = await generateArticleOutline(request);
    expect(result.data).toBeNull();
    expect(result.rejection).toMatch(/not configured/i);
    expect(generateJson).not.toHaveBeenCalled();
  });

  it('returns a rejection instead of inventing a draft', async () => {
    const result = await generateArticleDraft(request, ['## What to expect']);
    expect(result.data).toBeNull();
    expect(result.rejection).toMatch(/not configured/i);
  });
});

describe('aiArticle with Gemini', () => {
  beforeEach(() => isGeminiConfigured.mockReturnValue(true));

  it('sanitises the outline (drops emoji and brand)', async () => {
    generateJson.mockResolvedValue({ outline: ['## Best BaliWild ATV 😀', '## Duration'] });
    const result = await generateArticleOutline(request);
    expect(result.data?.outline).toEqual(['## Best ATV', '## Duration']);
  });

  it('rejects an empty outline', async () => {
    generateJson.mockResolvedValue({ outline: [] });
    const result = await generateArticleOutline(request);
    expect(result.data).toBeNull();
  });

  it('returns a draft and strips emoji/brand from the body', async () => {
    generateJson.mockResolvedValue({
      content: `BaliWild 😀 ${'word '.repeat(80)}`,
      metaDescription: 'A guide to Ubud ATV.',
      keywords: ['Ubud ATV', 'Bali'],
      tags: ['ATV', 'Ubud'],
    });
    const result = await generateArticleDraft(request, ['## What to expect']);
    expect(result.data?.content).not.toMatch(/baliwild|😀/i);
    expect(result.data?.metaDescription).toBe('A guide to Ubud ATV.');
  });

  it('rejects a too-short draft', async () => {
    generateJson.mockResolvedValue({ content: 'too short', metaDescription: '', keywords: [], tags: [] });
    const result = await generateArticleDraft(request, []);
    expect(result.data).toBeNull();
    expect(result.rejection).toMatch(/too short/i);
  });
});