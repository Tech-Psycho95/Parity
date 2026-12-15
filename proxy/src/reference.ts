// Reference price sources: Pyth Hermes (code path kept; public endpoint currently
// returns 401 "unauthorized" — see UNVERIFIED) and Finnhub (working default for
// US equities/ETFs with an API key).

import type { FetchOptions } from './cg';

export interface ReferencePrice {
  symbol: string;
  price: number;
  /** Unix ms when the reference was published/quoted. */
  publishedAt: number;
  source: 'pyth-hermes' | 'finnhub';
}

/** Finnhub /quote: { c: current, d: change, dp: change %, h, l, o, pc: prev close, t: unix seconds }. */
export async function fetchFinnhubQuote(symbol: string, apiKey: string): Promise<ReferencePrice> {
  const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${apiKey}`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Finnhub ${res.status} for ${symbol}`);
  const j = (await res.json()) as { c?: number; t?: number };
  if (typeof j.c !== 'number' || j.c <= 0) throw new Error(`Finnhub: no price for ${symbol}`);
  return {
    symbol,
    price: j.c,
    publishedAt: typeof j.t === 'number' && j.t > 0 ? j.t * 1000 : Date.now(),
    source: 'finnhub',
  };
}

/**
 * Pyth Hermes latest price. Endpoint shape:
 * GET https://hermes.pyth.network/v2/updates/price/latest?ids[]=<id>
 * Response: { parsed: [{ price: { price: "<int>", expo: n, publish_time: unixSec }, ... }] }
 * NOTE: public endpoint currently answers 401 "unauthorized" (verified 2025-12);
 * kept as a code path for when a Pyth Pro/bearer endpoint is configured.
 */
export async function fetchPythPrice(feedId: string, baseUrl = 'https://hermes.pyth.network'): Promise<ReferencePrice> {
  const url = `${baseUrl}/v2/updates/price/latest?ids%5B%5D=${feedId.replace(/^0x/, '')}`;
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Pyth Hermes ${res.status}`);
  const j = (await res.json()) as {
    parsed?: Array<{ price: { price: string; expo: number; publish_time: number } }>;
  };
  const p = j.parsed?.[0]?.price;
  if (!p) throw new Error('Pyth Hermes: no parsed price');
  const price = Number(p.price) * Math.pow(10, p.expo);
  return { symbol: feedId, price, publishedAt: p.publish_time * 1000, source: 'pyth-hermes' };
}

/**
 * Get a reference price for a US equity/ETF symbol.
 * Order: Finnhub (needs REFERENCE_API_KEY), then Pyth Hermes (needs pythFeedId).
 * Throws when no source can serve the symbol.
 */
export async function getReferencePrice(
  symbol: string,
  opts: { referenceApiKey?: string; pythFeedId?: string }
): Promise<ReferencePrice> {
  const errors: string[] = [];
  if (opts.referenceApiKey) {
    try {
      return await fetchFinnhubQuote(symbol, opts.referenceApiKey);
    } catch (e) {
      errors.push(String(e));
    }
  }
  if (opts.pythFeedId && !opts.pythFeedId.startsWith('TODO')) {
    try {
      return await fetchPythPrice(opts.pythFeedId);
    } catch (e) {
      errors.push(String(e));
    }
  }
  throw new Error(`No reference price for ${symbol}. ${errors.join(' | ')}`);
}
