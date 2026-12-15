// Cloudflare Worker: GET /assets, GET /assets/:mint
// Attribution: every payload carries source "CoinGecko API".

import { fetchTokenPools, fetchTokensMulti, type CgToken, type FetchOptions } from './cg';
import { getReferencePrice, type ReferencePrice } from './reference';
import {
  badge,
  impactBps,
  isComparable,
  liquidityGrade,
  premiumBps,
  sessionStatus,
  slippageEstimate,
  summaryLine,
  type LiquidityGrade,
  type ParityBadge,
  type SessionStatus,
} from './parity';
import registry from './registry.json';

export interface Env {
  COINGECKO_API_KEY?: string;
  CG_USE_DEMO?: string;
  REFERENCE_API_KEY?: string;
}

interface AssetEntry {
  ticker: string;
  name: string;
  category: string;
  referenceSymbol: string;
  mint: string;
  referenceSource: string;
  pythFeedId?: string;
}

function cgOpts(env: Env): FetchOptions {
  return {
    apiKey: env.COINGECKO_API_KEY,
    useDemo: env.CG_USE_DEMO === 'true',
    demoKey: env.COINGECKO_API_KEY,
  };
}

const DATA_SOURCE = 'CoinGecko API';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'content-type': 'application/json', 'x-data-source': DATA_SOURCE },
  });
}

interface AssetQuote {
  ticker: string;
  name: string;
  category: string;
  mint: string | null;
  priceUsd: number | null;
  change24hPct: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  badge: ParityBadge | null;
  liquidityGrade: LiquidityGrade | null;
  premiumBps: number | null;
  summaryLine: string | null;
  source: string;
  stale: boolean;
  note?: string;
}

async function handleAssets(env: Env): Promise<Response> {
  const assets = registry.assets as AssetEntry[];
  const real = assets.filter((a) => !a.mint.startsWith('TODO'));
  let tokens = new Map<string, CgToken>();
  const changeByMint = new Map<string, number>();
  let stale = false;
  if (real.length > 0) {
    try {
      tokens = await fetchTokensMulti(real.map((a) => a.mint), cgOpts(env));
    } catch {
      tokens = new Map();
    }
    // change24h comes from each token's top pool (token endpoint has no change field)
    await Promise.all(
      real.map(async (a) => {
        try {
          const pools = await fetchTokenPools(a.mint, cgOpts(env));
          const top = pools.find((p) => p.priceChange24hPct !== null);
          if (top?.priceChange24hPct != null) changeByMint.set(a.mint, top.priceChange24hPct);
        } catch {
          /* change is optional */
        }
      })
    );
  }
  const out: AssetQuote[] = await Promise.all(
    assets.map(async (a): Promise<AssetQuote> => {
      if (a.mint.startsWith('TODO')) {
        return {
          ticker: a.ticker, name: a.name, category: a.category, mint: null,
          priceUsd: null, change24hPct: null, liquidityUsd: null, volume24hUsd: null,
          badge: null, liquidityGrade: null, premiumBps: null, summaryLine: null,
          source: DATA_SOURCE, stale,
          note: 'mint pending verification with issuer/CoinGecko',
        };
      }
      const t = tokens.get(a.mint);
      let badgeValue: ParityBadge | null = null;
      let grade: LiquidityGrade | null = null;
      let premium: number | null = null;
      let line: string | null = null;
      if (t?.priceUsd && t.totalReserveInUsd) {
        const imp10k = impactBps(10_000, t.totalReserveInUsd);
        const imp1k = impactBps(1_000, t.totalReserveInUsd);
        grade = liquidityGrade(imp10k, imp1k);
        try {
          const ref = await getReferencePrice(a.referenceSymbol, {
            referenceApiKey: env.REFERENCE_API_KEY,
            pythFeedId: a.pythFeedId,
          });
          const session = sessionStatus(new Date());
          const refAgeMs = Math.max(0, Date.now() - ref.publishedAt);
          const comparable = isComparable(session, refAgeMs);
          premium = premiumBps(t.priceUsd, ref.price);
          badgeValue = badge(premium, comparable);
          line = summaryLine(session, badgeValue, grade, premium);
        } catch {
          badgeValue = 'Not comparable';
          line = null;
        }
      }
      return {
        ticker: a.ticker, name: a.name, category: a.category, mint: a.mint,
        priceUsd: t?.priceUsd ?? null,
        change24hPct: changeByMint.get(a.mint) ?? null,
        liquidityUsd: t?.totalReserveInUsd ?? null,
        volume24hUsd: t?.volume24hUsd ?? null,
        badge: badgeValue, liquidityGrade: grade, premiumBps: premium, summaryLine: line,
        source: DATA_SOURCE, stale,
      };
    })
  );
  return json({ assets: out, stale, source: DATA_SOURCE });
}

interface ParitySnapshot {
  ticker: string;
  session: SessionStatus;
  tokenPriceUsd: number | null;
  referencePriceUsd: number | null;
  referenceSource: string | null;
  referenceAgeSec: number | null;
  premiumBps: number | null;
  comparable: boolean;
  badge: ParityBadge;
  liquidityGrade: string;
  slippage: { orderUsd: number; estImpactBps: number }[];
  allInCostBpsBuy: number | null;
  summaryLine: string;
}

async function buildSnapshot(a: AssetEntry, token: CgToken, ref: ReferencePrice | null, env: Env): Promise<ParitySnapshot> {
  const now = Date.now();
  const session = sessionStatus(new Date(now));
  const refAgeMs = ref ? Math.max(0, now - ref.publishedAt) : null;
  const comparable = ref ? isComparable(session, refAgeMs) : false;
  const premium = ref && token.priceUsd ? premiumBps(token.priceUsd, ref.price) : null;
  const liq = token.totalReserveInUsd;
  const imp10k = liq ? impactBps(10_000, liq) : null;
  const imp1k = liq ? impactBps(1_000, liq) : null;
  const grade = liquidityGrade(imp10k, imp1k);
  const b = badge(premium, comparable);
  const orders = [100, 1_000, 10_000];
  return {
    ticker: a.ticker,
    session,
    tokenPriceUsd: token.priceUsd,
    referencePriceUsd: ref?.price ?? null,
    referenceSource: ref?.source ?? null,
    referenceAgeSec: refAgeMs === null ? null : Math.round(refAgeMs / 1000),
    premiumBps: premium,
    comparable,
    badge: b,
    liquidityGrade: grade,
    slippage: orders.map((o) => ({ orderUsd: o, estImpactBps: liq ? Math.round(impactBps(o, liq) * 100) / 100 : 0 })),
    allInCostBpsBuy: premium === null || !liq ? null : Math.round((premium + impactBps(100, liq)) * 100) / 100,
    summaryLine: summaryLine(session, b, grade, premium),
  };
}

async function handleAssetDetail(mint: string, env: Env): Promise<Response> {
  const assets = registry.assets as AssetEntry[];
  const entry = assets.find((a) => a.mint === mint);
  if (!entry) return json({ error: 'Unknown mint' }, 404);
  if (mint.startsWith('TODO')) {
    return json({ error: 'mint pending verification', ticker: entry.ticker }, 404);
  }

  const opts = cgOpts(env);
  const [tokenRes, poolsRes, refSettled] = await Promise.all([
    fetchTokensMulti([mint], opts).then((m) => ({ data: m.get(mint) ?? null })).catch(() => ({ data: null })),
    fetchTokenPools(mint, opts).catch(() => [] as Awaited<ReturnType<typeof fetchTokenPools>>),
    getReferencePrice(entry.referenceSymbol, {
      referenceApiKey: env.REFERENCE_API_KEY,
      pythFeedId: entry.pythFeedId,
    }).catch((e: unknown) => ({ error: String(e) }) as { error: string }),
  ]);

  const token = tokenRes.data;
  if (!token) return json({ error: 'Token not found on CoinGecko', ticker: entry.ticker }, 404);

  const ref: ReferencePrice | null = 'error' in refSettled ? null : (refSettled as ReferencePrice);
  const snapshot = await buildSnapshot(entry, token, ref, env);

  const pools = poolsRes.slice(0, 5).map((p) => ({
    address: p.address, name: p.name, dex: p.dex,
    reserveInUsd: p.reserveInUsd, volume24hUsd: p.volume24hUsd,
    priceChange24hPct: p.priceChange24hPct,
  }));

  // Security info from Solana RPC (best-effort; null when unavailable).
  const security = await fetchSecurity(mint).catch(() => null);

  return json({
    ticker: entry.ticker,
    name: entry.name,
    category: entry.category,
    token: {
      mint: token.address,
      priceUsd: token.priceUsd,
      liquidityUsd: token.totalReserveInUsd,
      volume24hUsd: token.volume24hUsd,
      marketCapUsd: token.marketCapUsd,
    },
    topPools: pools,
    security,
    parity: snapshot,
    referenceError: 'error' in refSettled ? String(refSettled.error) : null,
    source: DATA_SOURCE,
    disclaimer: 'Not investment advice; tokenized assets may be restricted in your jurisdiction.',
  });
}

interface SecurityInfo {
  mintAuthority: string | null;
  freezeAuthority: string | null;
  top10HolderSharePct: number | null;
}

async function fetchSecurity(mint: string): Promise<SecurityInfo | null> {
  const rpc = 'https://api.mainnet-beta.solana.com';
  const enc = (method: string, params: unknown[]) => ({
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const accRes = await fetch(rpc, enc('getAccountInfo', [mint, { encoding: 'jsonParsed' }]));
  const acc = (await accRes.json()) as { result?: { value?: { data?: { parsed?: { info?: Record<string, string> } } } } };
  const info = acc.result?.value?.data?.parsed?.info;
  const holdersRes = await fetch(rpc, enc('getTokenLargestAccounts', [mint]));
  const holders = (await holdersRes.json()) as { result?: { value?: Array<{ uiAmountString?: string }> } };
  const supplyRes = await fetch(rpc, enc('getTokenSupply', [mint]));
  const supply = (await supplyRes.json()) as { result?: { value?: { uiAmountString?: string } } };
  const top10 = (holders.result?.value ?? []).slice(0, 10).reduce((s, h) => s + Number(h.uiAmountString ?? 0), 0);
  const total = Number(supply.result?.value?.uiAmountString ?? 0);
  return {
    mintAuthority: info?.mintAuthority ?? null,
    freezeAuthority: info?.freezeAuthority ?? null,
    top10HolderSharePct: total > 0 && top10 > 0 ? Math.round((top10 / total) * 10000) / 100 : null,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (request.method === 'GET' && (path === '/health' || path === '/')) {
      return json({ ok: true, source: DATA_SOURCE });
    }
    if (request.method === 'GET' && path === '/assets') {
      try {
        return await handleAssets(env);
      } catch (e) {
        return json({ error: String(e), source: DATA_SOURCE }, 502);
      }
    }
    const detail = path.match(/^\/assets\/([1-9A-HJ-NP-Za-km-z]{32,44})$/);
    if (request.method === 'GET' && detail) {
      try {
        return await handleAssetDetail(detail[1], env);
      } catch (e) {
        return json({ error: String(e), source: DATA_SOURCE }, 502);
      }
    }
    return json({ error: 'Not found' }, 404);
  },
} as ExportedHandler<Env>;
