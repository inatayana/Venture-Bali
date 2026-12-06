/**
 * BaliWild — IndexNow submission (Bing, Yandex, Seznam, Naver)
 * ------------------------------------------------------------
 * IndexNow is a key-authenticated push endpoint: a search engine that
 * participates can pick up a changed URL immediately instead of waiting for a
 * crawl. Google does not consume IndexNow, so this is complementary to the
 * sitemap and normal crawling.
 *
 * Honest status only: when no key is configured the caller is told so, never a
 * fabricated success.
 */

export type IndexNowStatus = 'not_configured' | 'submitted' | 'failed' | 'invalid_url';

export interface IndexNowResult {
  success: boolean;
  message: string;
  status: IndexNowStatus;
}

const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function isIndexNowConfigured(): boolean {
  return Boolean(process.env.INDEXNOW_KEY && process.env.INDEXNOW_KEY.trim());
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Submit up to 10,000 URLs. Returns `not_configured` when INDEXNOW_KEY is
 * missing and `invalid_url` when any URL is not absolute https.
 */
export async function submitIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    return {
      success: false,
      message:
        'IndexNow belum dikonfigurasi. Set INDEXNOW_KEY (dan INDEXNOW_KEY_LOCATION bila perlu), lalu submit ulang.',
      status: 'not_configured',
    };
  }

  const list = urls.map((url) => url.trim()).filter(Boolean);
  if (list.length === 0) {
    return { success: false, message: 'Tidak ada URL untuk disubmit.', status: 'invalid_url' };
  }
  if (!list.every(isHttpsUrl)) {
    return {
      success: false,
      message: 'Semua URL harus absolut dan memakai https.',
      status: 'invalid_url',
    };
  }

  const host = new URL(list[0]).host;
  const keyLocation =
    process.env.INDEXNOW_KEY_LOCATION?.trim() || `https://${host}/${key}.txt`;

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList: list }),
    });

    if (response.status === 200 || response.status === 202) {
      return {
        success: true,
        message: `IndexNow menerima ${list.length} URL.`,
        status: 'submitted',
      };
    }

    return {
      success: false,
      message: `IndexNow menolak submission (HTTP ${response.status}).`,
      status: 'failed',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'IndexNow request failed.',
      status: 'failed',
    };
  }
}