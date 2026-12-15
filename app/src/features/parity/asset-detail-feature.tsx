import { useState } from 'react'
import { Linking, ScrollView, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { useMutation } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button, Card } from 'heroui-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { paritySignTestMemo } from '@/features/parity/util/parity-sign-test-memo'
import {
  badgeColors,
  formatUsd,
  formatCompact,
  useAssetDetail,
} from '@/features/parity/api'
import { DATA_SOURCE, DISCLAIMER } from '@/features/parity/config'

function BadgeChip({ badge }: { badge: string }) {
  const { bg, text } = badgeColors(badge as never)
  return (
    <View style={{ backgroundColor: bg }} className="rounded-full px-3 py-1">
      <Text style={{ color: text }} className="text-sm font-semibold">
        {badge}
      </Text>
    </View>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-1">
      <Text className="text-sm text-neutral-400">{label}</Text>
      <Text className="text-sm font-medium text-white">{value}</Text>
    </View>
  )
}

export function AssetDetailFeature({ mint }: { mint: string }) {
  const { data, isLoading, isError, error, refetch } = useAssetDetail(mint)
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

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-neutral-400">Loading asset…</Text>
      </View>
    )
  }
  if (isError || !data) {
    return (
      <View className="flex-1 items-center justify-center gap-2">
        <Text className="text-red-400">Could not load asset</Text>
        <Text className="text-xs text-neutral-500">{String(error)}</Text>
      </View>
    )
  }

  const p = data.parity
  const premiumStr = p.premiumBps === null ? '—' : `${p.premiumBps >= 0 ? '+' : ''}${p.premiumBps.toFixed(0)} bps`
  const solscan = signature ? `https://solscan.io/tx/${signature}?cluster=devnet` : null

  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-4 pb-8">
      {/* Header + summary line */}
      <Card className="gap-2 p-5">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-white">{data.ticker}</Text>
            <Text className="text-xs text-neutral-400">{data.name}</Text>
          </View>
          <BadgeChip badge={p.badge} />
        </View>
        <Text className="text-5xl font-bold text-white">{formatUsd(data.token.priceUsd)}</Text>
        <Text className="text-sm leading-relaxed text-neutral-300">{p.summaryLine}</Text>
      </Card>

      {/* Parity card */}
      <Card className="gap-1 p-5">
        <Card.Title className="text-white">Parity</Card.Title>
        <Row label="Token price" value={formatUsd(data.token.priceUsd, 4)} />
        <Row
          label={`Reference (${p.referenceSource ?? 'n/a'})`}
          value={p.referencePriceUsd === null ? 'Not comparable' : formatUsd(p.referencePriceUsd, 4)}
        />
        <Row label="Premium" value={premiumStr} />
        <Row
          label="Reference age"
          value={p.referenceAgeSec === null ? '—' : `${p.referenceAgeSec}s ago`}
        />
        <Row label="Session" value={p.session} />
        {p.comparable ? null : (
          <Text className="mt-1 text-xs text-amber-400">
            Premium not shown: market closed or reference stale.
          </Text>
        )}
      </Card>

      {/* Liquidity + slippage */}
      <Card className="gap-1 p-5">
        <Card.Title className="text-white">Liquidity & slippage</Card.Title>
        <Row label="Pool liquidity" value={formatCompact(data.token.liquidityUsd)} />
        <Row label="24h volume" value={formatCompact(data.token.volume24hUsd)} />
        <Row label="Liquidity grade" value={p.liquidityGrade} />
        {p.slippage.map((s) => (
          <Row key={s.orderUsd} label={`Est. impact at $${s.orderUsd.toLocaleString()}`} value={`${s.estImpactBps} bps`} />
        ))}
        <Text className="mt-1 text-xs text-neutral-500">Rough estimate; a live quote is the source of truth.</Text>
      </Card>

      {/* Security */}
      <Card className="gap-1 p-5">
        <Card.Title className="text-white">Security</Card.Title>
        <Row label="Mint authority" value={data.security?.mintAuthority ? ellipsify(data.security.mintAuthority) : 'None / revoked'} />
        <Row label="Freeze authority" value={data.security?.freezeAuthority ? ellipsify(data.security.freezeAuthority) : 'None / revoked'} />
        <Row
          label="Top-10 holders"
          value={data.security?.top10HolderSharePct == null ? 'Unavailable' : `${data.security.top10HolderSharePct}%`}
        />
      </Card>

      {/* Top pools */}
      <Card className="gap-2 p-5">
        <Card.Title className="text-white">Top pools</Card.Title>
        {data.topPools.map((pool) => (
          <View key={pool.address} className="flex-row justify-between py-1">
            <Text className="flex-1 text-sm text-neutral-300" numberOfLines={1}>
              {pool.name}
            </Text>
            <Text className="text-sm text-neutral-400">{formatCompact(pool.reserveInUsd)}</Text>
          </View>
        ))}
      </Card>

      {/* Actions */}
      {account ? (
        <Button onPress={() => signTicket.mutate()} isDisabled={signTicket.isPending}>
          {signTicket.isPending ? 'Signing…' : 'Sign Trade Ticket (devnet)'}
        </Button>
      ) : (
        <WalletUiConnectButton connect={wallet.connect} size="lg">
          Connect wallet to sign
        </WalletUiConnectButton>
      )}
      {signTicket.isError ? <Text className="text-red-400">Error: {String(signTicket.error)}</Text> : null}
      {signature ? (
        <Card className="gap-2 p-4">
          <Text className="text-sm font-semibold text-green-400">Trade ticket signed ✓</Text>
          <Text className="text-xs text-neutral-400" selectable>
            {ellipsify(signature, 16)}
          </Text>
          {solscan ? (
            <Text className="text-sm text-blue-400" onPress={() => void Linking.openURL(solscan)}>
              View on Solscan (devnet)
            </Text>
          ) : null}
        </Card>
      ) : null}

      {/* Attribution + disclaimer */}
      <View className="items-center gap-1 pt-2">
        <Text className="text-xs text-neutral-500">Data: {DATA_SOURCE}</Text>
        <Text className="px-6 text-center text-xs text-neutral-600">{DISCLAIMER}</Text>
      </View>
    </ScrollView>
  )
}
