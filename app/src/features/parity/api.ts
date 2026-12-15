import { useQuery } from '@tanstack/react-query'

import { PROXY_URL } from '@/features/parity/config'

export type ParityBadge = 'In line' | 'Watch' | 'Dislocated' | 'Not comparable'
export type LiquidityGrade = 'A' | 'B' | 'C' | 'D'

export interface AssetQuote {
  ticker: string
  name: string
  category: string
  mint: string | null
  priceUsd: number | null
  change24hPct: number | null
  liquidityUsd: number | null
  volume24hUsd: number | null
  badge: ParityBadge | null
  liquidityGrade: LiquidityGrade | null
  premiumBps: number | null
  summaryLine: string | null
  source: string
  stale: boolean
  note?: string
}

export interface ParitySnapshot {
  ticker: string
  session: string
  tokenPriceUsd: number | null
  referencePriceUsd: number | null
  referenceSource: string | null
  referenceAgeSec: number | null
  premiumBps: number | null
  comparable: boolean
  badge: ParityBadge
  liquidityGrade: string
  slippage: { orderUsd: number; estImpactBps: number }[]
  allInCostBpsBuy: number | null
  summaryLine: string
}

export interface AssetDetail {
  ticker: string
  name: string
  category: string
  token: {
    mint: string
    priceUsd: number | null
    liquidityUsd: number | null
    volume24hUsd: number | null
    marketCapUsd: number | null
  }
  topPools: {
    address: string
    name: string
    dex: string
    reserveInUsd: number | null
    volume24hUsd: number | null
    priceChange24hPct: number | null
  }[]
  security: {
    mintAuthority: string | null
    freezeAuthority: string | null
    top10HolderSharePct: number | null
  } | null
  parity: ParitySnapshot
  referenceError: string | null
  source: string
  disclaimer: string
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${PROXY_URL}${path}`, { headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error(`Proxy ${res.status} for ${path}`)
  return (await res.json()) as T
}

export function useMarkets() {
  return useQuery({
    queryKey: ['markets'],
    queryFn: () => getJson<{ assets: AssetQuote[]; stale: boolean; source: string }>('/assets'),
    refetchInterval: 30_000,
  })
}

export function useAssetDetail(mint: string) {
  return useQuery({
    queryKey: ['asset', mint],
    queryFn: () => getJson<AssetDetail>(`/assets/${mint}`),
    refetchInterval: 30_000,
  })
}

export function badgeColors(badge: ParityBadge | null | undefined): { bg: string; text: string } {
  switch (badge) {
    case 'In line':
      return { bg: '#14532D', text: '#4ADE80' }
    case 'Watch':
      return { bg: '#451A03', text: '#FBBF24' }
    case 'Dislocated':
      return { bg: '#450A0A', text: '#F87171' }
    default:
      return { bg: '#1F2937', text: '#9CA3AF' }
  }
}

export function formatUsd(v: number | null | undefined, digits = 2): string {
  if (v === null || v === undefined) return '—'
  return `$${v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

export function formatCompact(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—'
  return `$${Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v)}`
}
