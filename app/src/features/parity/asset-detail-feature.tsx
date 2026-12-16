import { useState } from 'react'
import { Linking, ScrollView, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { paritySignTestMemo } from '@/features/parity/util/parity-sign-test-memo'
import { formatUsd, formatCompact, useAssetDetail } from '@/features/parity/api'
import { DATA_SOURCE, DISCLAIMER } from '@/features/parity/config'
import { GradeBadge, NetworkBadge, StatusBadge } from '@/features/parity/ui/badges'
import { Card, LoadingView, MetricRow, PriceText, PrimaryButton, SectionTitle, StateView } from '@/features/parity/ui/primitives'

export function AssetDetailFeature({ mint }: { mint: string }) {
  const router = useRouter()
  const { data, isLoading, isError, error } = useAssetDetail(mint)
  const wallet = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { account } = wallet
  const [signature, setSignature] = useState<string | null>(null)

  const signTicket = useMutation({
    mutationFn: async () => {
      if (!account || !data) throw new Error('Wallet not connected or data missing')
      const p = data.parity
      const memo = [
        'Parity trade ticket',
        `ticker:${p.ticker}`,
        `token:${p.tokenPriceUsd?.toFixed(4) ?? 'NA'}`,
        `ref:${p.referencePriceUsd?.toFixed(4) ?? 'NA'}`,
        `premium_bps:${p.premiumBps === null ? 'NA' : Math.round(p.premiumBps)}`,
        `session:${p.session}`,
        `cluster:${cluster.id}`,
        `ts:${new Date().toISOString()}`,
        `Data: ${DATA_SOURCE}`,
      ].join(' | ')
      return paritySignTestMemo({ account, client, signTransactions: wallet.signTransactions, text: memo })
    },
    onSuccess: (sig) => {
      setSignature(sig)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    },
    onError: () => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    },
  })

  if (isLoading) return <LoadingView label="Loading asset…" />
  if (isError || !data) return <StateView title="Couldn't load this asset" hint={String(error)} />

  const p = data.parity
  const change = data.topPools[0]?.priceChange24hPct ?? null
  const changeColor = change === null ? '#697386' : change >= 0 ? '#15803D' : '#B91C1C'
  const premiumStr = p.premiumBps === null ? '—' : `${p.premiumBps >= 0 ? '+' : ''}${p.premiumBps.toFixed(0)} bps`
  const premiumColor =
    p.badge === 'Not comparable' ? '#6B7280' : p.premiumBps === null ? '#101827' : p.premiumBps > 150 ? '#B91C1C' : p.premiumBps > 50 ? '#B45309' : p.premiumBps >= 0 ? '#B45309' : '#15803D'
  const solscan = signature ? `https://solscan.io/tx/${signature}?cluster=devnet` : null

  return (
    <ScrollView className="flex-1 bg-ivory" contentContainerClassName="px-5 pb-10 pt-2" showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View className="pb-5 pt-1">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-[26px] font-bold tracking-tight text-ink">{data.ticker}</Text>
            <Text className="mt-0.5 text-[13px] text-slate" numberOfLines={1}>{data.name}</Text>
          </View>
          <StatusBadge badge={p.badge} />
        </View>
        <View className="mt-4 flex-row items-end justify-between">
          <PriceText value={formatUsd(data.token.priceUsd)} size="xxl" />
          {change !== null ? (
            <Text style={{ color: changeColor }} className="pb-1 text-[15px] font-bold">
              {change >= 0 ? '+' : ''}{change.toFixed(2)}% 24h
            </Text>
          ) : null}
        </View>
        <View className="mt-3 flex-row items-center gap-2">
          <NetworkBadge label={cluster.label} />
          <View className="rounded-full border border-border bg-white px-2.5 py-1">
            <Text className="text-[11px] font-semibold text-slate">Market {p.session.toLowerCase()}</Text>
          </View>
        </View>
        <Text className="mt-3 text-[13px] leading-relaxed text-slate">{p.summaryLine}</Text>
      </View>

      {/* Parity card */}
      <Card className="mb-4">
        <SectionTitle>Price parity</SectionTitle>
        <View className="mt-3">
          <MetricRow label="Token price" value={formatUsd(data.token.priceUsd, 4)} />
          <MetricRow
            label={`Reference (${p.referenceSource ?? 'n/a'})`}
            value={p.referencePriceUsd === null ? 'Not comparable' : formatUsd(p.referencePriceUsd, 4)}
          />
          <View className="mt-1 flex-row items-center justify-between rounded-xl bg-ivory px-3 py-2.5">
            <Text className="text-[13px] font-semibold text-slate">Premium</Text>
            <Text style={{ color: premiumColor }} className="text-[17px] font-bold" >
              {premiumStr}
            </Text>
          </View>
          <View className="mt-2">
            <MetricRow label="Reference age" value={p.referenceAgeSec === null ? '—' : `${p.referenceAgeSec}s ago`} />
            <MetricRow label="Session" value={p.session} />
          </View>
          {p.comparable ? null : (
            <Text className="mt-2 rounded-lg bg-na-bg px-3 py-2 text-[12px] font-medium leading-relaxed text-na">
              Premium not shown as live: market closed or reference older than 10 minutes.
            </Text>
          )}
        </View>
      </Card>

      {/* Liquidity & slippage */}
      <Card className="mb-4">
        <View className="flex-row items-center justify-between">
          <SectionTitle>Liquidity & slippage</SectionTitle>
          <GradeBadge grade={p.liquidityGrade} />
        </View>
        <View className="mt-3">
          <MetricRow label="Pool liquidity" value={formatCompact(data.token.liquidityUsd)} />
          <MetricRow label="24h volume" value={formatCompact(data.token.volume24hUsd)} />
          <MetricRow label="Liquidity grade" value={p.liquidityGrade} />
          <View className="my-1 border-t border-border" />
          {p.slippage.map((s) => (
            <MetricRow key={s.orderUsd} label={`Est. impact at $${s.orderUsd.toLocaleString()}`} value={`${s.estImpactBps} bps`} />
          ))}
          <Text className="mt-2 text-[11px] leading-relaxed text-slate">
            Rough estimate (S / (R + S), R = half of pool liquidity). A live quote is the source of truth for a real trade.
          </Text>
        </View>
      </Card>

      {/* Security */}
      <Card className="mb-4">
        <View className="flex-row items-center gap-2">
          <Ionicons name="shield-checkmark-outline" size={15} color="#365CF5" />
          <SectionTitle>Security</SectionTitle>
        </View>
        <View className="mt-3">
          <MetricRow label="Mint authority" value={data.security?.mintAuthority ? ellipsify(data.security.mintAuthority) : 'None / revoked'} />
          <MetricRow label="Freeze authority" value={data.security?.freezeAuthority ? ellipsify(data.security.freezeAuthority) : 'None / revoked'} />
          <MetricRow
            label="Top-10 holders"
            value={data.security?.top10HolderSharePct == null ? 'Unavailable' : `${data.security.top10HolderSharePct}%`}
          />
        </View>
      </Card>

      {/* Top pools */}
      <Card className="mb-4">
        <SectionTitle>Top pools</SectionTitle>
        <View className="mt-2">
          {data.topPools.map((pool, i) => (
            <View
              key={pool.address}
              className={`flex-row items-center justify-between py-2.5 ${i > 0 ? 'border-t border-border' : ''}`}
            >
              <Text className="flex-1 pr-3 text-[14px] font-medium text-ink" numberOfLines={1}>
                {pool.name}
              </Text>
              <Text className="text-[13px] font-semibold text-slate" style={{ fontVariant: ['tabular-nums'] }}>
                {formatCompact(pool.reserveInUsd)}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Wallet action */}
      <View className="mb-4">
        {account ? (
          <PrimaryButton
            label={signTicket.isPending ? 'Waiting for wallet…' : 'Sign Trade Ticket (devnet)'}
            onPress={() => signTicket.mutate()}
            loading={signTicket.isPending}
          />
        ) : (
          <PrimaryButton label="Connect wallet to sign" onPress={() => void wallet.connect()} />
        )}
        <Text className="mt-2 text-center text-[11px] leading-relaxed text-slate">
          Devnet memo demonstration — signed, never broadcast. Not a stock purchase or swap.
        </Text>
        {signTicket.isError ? <Text className="mt-2 text-center text-[13px] font-semibold text-off">Error: {String(signTicket.error)}</Text> : null}
        {signature ? (
          <Card className="mt-3 !border-ok/30 !bg-ok-bg">
            <Text className="text-[14px] font-bold text-ok">Trade ticket signed ✓</Text>
            <Text className="mt-1 text-[12px] text-ink" selectable>
              {ellipsify(signature, 16)}
            </Text>
            {solscan ? (
              <Text className="mt-1 text-[13px] font-semibold text-cobalt" onPress={() => void Linking.openURL(solscan)}>
                View on Solscan (devnet)
              </Text>
            ) : null}
          </Card>
        ) : null}
      </View>

      {/* Footer */}
      <View className="items-center gap-1 pb-4 pt-1">
        <Text className="text-[11px] text-slate">Data: {DATA_SOURCE}</Text>
        <Text className="px-6 text-center text-[11px] leading-relaxed text-slate/70">{DISCLAIMER}</Text>
      </View>
    </ScrollView>
  )
}
