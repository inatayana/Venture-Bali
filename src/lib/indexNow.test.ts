import { isIndexNowConfigured, submitIndexNow } from './indexNow';

describe('indexNow', () => {
  const originalKey = process.env.INDEXNOW_KEY;
  const originalLocation = process.env.INDEXNOW_KEY_LOCATION;

  afterEach(() => {
    if (originalKey === undefined) delete process.env.INDEXNOW_KEY;
    else process.env.INDEXNOW_KEY = originalKey;
    if (originalLocation === undefined) delete process.env.INDEXNOW_KEY_LOCATION;
    else process.env.INDEXNOW_KEY_LOCATION = originalLocation;
    jest.restoreAllMocks();
  });

  it('reports not_configured when no key is set', async () => {
    delete process.env.INDEXNOW_KEY;
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;

    expect(isIndexNowConfigured()).toBe(false);
    const result = await submitIndexNow(['https://baliwild.com/blog/atv-ubud']);
    expect(result.status).toBe('not_configured');
    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects non-https URLs', async () => {
    process.env.INDEXNOW_KEY = 'test-key';
    const result = await submitIndexNow(['http://baliwild.com/blog/atv-ubud']);
    expect(result.status).toBe('invalid_url');
  });

  it('posts the key, host and url list to the IndexNow endpoint', async () => {
    process.env.INDEXNOW_KEY = 'test-key';
    delete process.env.INDEXNOW_KEY_LOCATION;
    const fetchMock = jest.fn().mockResolvedValue({ status: 200 });
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await submitIndexNow(['https://baliwild.com/blog/atv-ubud']);
    expect(result.status).toBe('submitted');
    expect(result.success).toBe(true);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.indexnow.org/indexnow');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body.host).toBe('baliwild.com');
    expect(body.key).toBe('test-key');
    expect(body.urlList).toEqual(['https://baliwild.com/blog/atv-ubud']);
  });
});