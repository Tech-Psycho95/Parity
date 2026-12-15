// CoinGecko client with 20s in-memory cache and last-good fallback.

export const CACHE_TTL_MS = 20_000;

type CacheEntry = { at: number; data: unknown };
const cache = new Map<string, CacheEntry>();
const lastGood = new Map<string, CacheEntry>();

export interface FetchOptions {
  apiKey?: string;
  useDemo?: boolean;
  demoKey?: string;
}

function baseUrl(opts: FetchOptions): { url: string; headers: Record<string, string> } {
  // Onchain endpoints only exist on the pro-api host. Demo mode switches the
  // auth header (x-cg-demo-api-key), not the host.
  const headers: Record<string, string> = {};
  if (opts.useDemo) {
    if (opts.demoKey) headers['x-cg-demo-api-key'] = opts.demoKey;
  } else if (opts.apiKey) {
    headers['x-cg-pro-api-key'] = opts.apiKey;
  }
  return { url: 'https://pro-api.coingecko.com/api/v3', headers };
}

/**
 * Fetch a CoinGecko endpoint with a 20s cache. On failure, returns the last
 * good response for that URL with `stale: true` attached.
 */
export async function cgFetch(path: string, opts: FetchOptions): Promise<{ data: unknown; stale: boolean }> {
  const { url: base, headers } = baseUrl(opts);
  const url = `${base}${path}`;
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && now - hit.at < CACHE_TTL_MS) {
    return { data: hit.data, stale: false };
  }
  try {
    const res = await fetch(url, { headers: { accept: 'application/json', ...headers } });
    if (!res.ok) throw new Error(`CoinGecko ${res.status} ${res.statusText} for ${path}`);
    const data = (await res.json()) as unknown;
    cache.set(url, { at: now, data });
    lastGood.set(url, { at: now, data });
    return { data, stale: false };
  } catch (err) {
    const good = lastGood.get(url);
    if (good) return { data: good.data, stale: true };
    throw err;
  }
}

// ---- Verified CoinGecko onchain response shapes (network `solana`) ----
// GET /onchain/networks/{network}/tokens/multi/{addresses} (comma-separated, <=30)
// GET /onchain/networks/{network}/tokens/{address}
// data[].attributes: address, name, symbol, decimals, image_url, coingecko_coin_id,
//   total_supply, normalized_total_supply, price_usd, fdv_usd, total_reserve_in_usd,
//   volume_usd: { h24 }, market_cap_usd
// GET /onchain/networks/{network}/tokens/{address}/pools?page=1
// data[].attributes: ..., base_token_price_usd, quote_token_price_usd,
//   reserve_in_usd, volume_usd: {h24}, price_change_percentage: { h24 }, ...

export interface CgToken {
  address: string;
  name: string;
  symbol: string;
  priceUsd: number | null;
  totalReserveInUsd: number | null;
  volume24hUsd: number | null;
  marketCapUsd: number | null;
}

function num(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? n : null;
}

export function parseCgToken(attrs: Record<string, unknown>): CgToken {
  const vol = attrs.volume_usd as Record<string, unknown> | undefined;
  return {
    address: String(attrs.address ?? ''),
    name: String(attrs.name ?? ''),
    symbol: String(attrs.symbol ?? ''),
    priceUsd: num(attrs.price_usd),
    totalReserveInUsd: num(attrs.total_reserve_in_usd),
    volume24hUsd: num(vol?.h24),
    marketCapUsd: num(attrs.market_cap_usd),
  };
}

/** Fetch multiple tokens on one network (<=30 addresses per call). */
export async function fetchTokensMulti(mints: string[], opts: FetchOptions): Promise<Map<string, CgToken>> {
  const out = new Map<string, CgToken>();
  for (let i = 0; i < mints.length; i += 30) {
    const chunk = mints.slice(i, i + 30).join(',');
    const { data } = await cgFetch(`/onchain/networks/solana/tokens/multi/${chunk}`, opts);
    const arr = (data as { data?: Array<{ attributes: Record<string, unknown> }> }).data ?? [];
    for (const item of arr) {
      const t = parseCgToken(item.attributes);
      if (t.address) out.set(t.address, t);
    }
  }
  return out;
}

export interface CgPool {
  address: string;
  name: string;
  dex: string;
  reserveInUsd: number | null;
  volume24hUsd: number | null;
  priceChange24hPct: number | null;
  baseTokenPriceUsd: number | null;
}

export async function fetchTokenPools(mint: string, opts: FetchOptions): Promise<CgPool[]> {
  const { data } = await cgFetch(`/onchain/networks/solana/tokens/${mint}/pools?page=1`, opts);
  const arr = (data as { data?: Array<{ attributes: Record<string, unknown>; relationships?: unknown }> }).data ?? [];
  return arr.slice(0, 10).map((p) => {
    const a = p.attributes;
    const vol = a.volume_usd as Record<string, unknown> | undefined;
    const pcp = a.price_change_percentage as Record<string, unknown> | undefined;
    const rel = a.relationships as { base_token?: { data?: { id?: string } } } | undefined;
    const baseId = rel?.base_token?.data?.id ?? '';
    // pool id is like "solana_<addr>"; take address after prefix for the base token check
    const baseAddress = baseId.startsWith('solana_') ? baseId.slice(7) : baseId;
    const isBase = baseAddress === mint;
    return {
      address: String(a.address ?? ''),
      name: String(a.name ?? ''),
      dex: String((a as { dex?: string }).dex ?? ''),
      reserveInUsd: num(a.reserve_in_usd),
      volume24hUsd: num(vol?.h24),
      // pool h24 change is quoted from the base token side; if our token is the quote, negate
      priceChange24hPct: num(pcp?.h24) === null ? null : (isBase ? num(pcp?.h24) : -(num(pcp?.h24) as number)),
      baseTokenPriceUsd: num(isBase ? a.base_token_price_usd : a.quote_token_price_usd),
    };
  });
}
