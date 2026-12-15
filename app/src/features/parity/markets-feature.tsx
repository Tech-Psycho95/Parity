import { useState } from 'react'
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from 'react-native'
import { Card } from 'heroui-native'
import { useRouter } from 'expo-router'

import {
  badgeColors,
  formatUsd,
  formatCompact,
  useMarkets,
  type AssetQuote,
} from '@/features/parity/api'
import { DATA_SOURCE } from '@/features/parity/config'

function BadgeChip({ badge }: { badge: AssetQuote['badge'] }) {
  const { bg, text } = badgeColors(badge)
  return (
    <View style={{ backgroundColor: bg }} className="rounded-full px-2.5 py-1">
      <Text style={{ color: text }} className="text-xs font-semibold">
        {badge ?? 'Not comparable'}
      </Text>
    </View>
  )
}

function MarketRow({ item, onPress }: { item: AssetQuote; onPress: () => void }) {
  const change = item.change24hPct
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card className="mb-3 p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-lg font-bold text-white">{item.ticker}</Text>
            <Text className="text-xs text-neutral-400">{item.name}</Text>
          </View>
          <BadgeChip badge={item.badge} />
        </View>
        <View className="mt-3 flex-row items-end justify-between">
          <Text className="text-4xl font-bold text-white">{formatUsd(item.priceUsd)}</Text>
          <View className="items-end">
            <Text className={(change ?? 0) >= 0 ? 'text-green-400' : 'text-red-400'}>
              {change === null ? '—' : `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`}
            </Text>
            <Text className="text-xs text-neutral-400">Liq {formatCompact(item.liquidityUsd)} · {item.liquidityGrade ?? '—'}</Text>
          </View>
        </View>
        {item.stale ? (
          <Text className="mt-2 text-xs text-amber-400">Showing last-known data (source unavailable)</Text>
        ) : null}
      </Card>
    </Pressable>
  )
}

export function MarketsFeature() {
  const router = useRouter()
  const { data, isLoading, isError, error, refetch, isRefetching, dataUpdatedAt } = useMarkets()
  const [query, setQuery] = useState('')

  const assets = (data?.assets ?? []).filter(
    (a) => a.ticker.toLowerCase().includes(query.toLowerCase()) || a.name.toLowerCase().includes(query.toLowerCase()),
  )

  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : null

  return (
    <View className="flex-1">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search ticker or name"
        placeholderTextColor="#6B7280"
        className="mb-3 rounded-xl border border-neutral-800 px-4 py-2.5 text-white"
        autoCapitalize="none"
      />
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-neutral-400">Loading markets…</Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center gap-2">
          <Text className="text-red-400">Could not load markets</Text>
          <Text className="text-xs text-neutral-500">{String(error)}</Text>
        </View>
      ) : assets.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-neutral-400">No assets match “{query}”</Text>
        </View>
      ) : (
        <FlatList
          data={assets}
          keyExtractor={(item) => item.ticker}
          renderItem={({ item }) => (
            <MarketRow item={item} onPress={() => item.mint && router.push(`/asset/${item.mint}`)} />
          )}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor="#9CA3AF" />}
          ListFooterComponent={
            <View className="items-center gap-1 py-3">
              <Text className="text-xs text-neutral-500">Data: {DATA_SOURCE}</Text>
              {lastUpdated ? <Text className="text-xs text-neutral-600">Updated {lastUpdated}</Text> : null}
            </View>
          }
        />
      )}
    </View>
  )
}
