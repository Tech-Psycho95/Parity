import { useState } from 'react'
import { FlatList, RefreshControl, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useMarkets, type AssetQuote } from '@/features/parity/api'
import { DATA_SOURCE } from '@/features/parity/config'
import { AssetCard } from '@/features/parity/ui/asset-card'
import { NetworkBadge } from '@/features/parity/ui/badges'
import { LoadingView, StateView } from '@/features/parity/ui/primitives'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'

export function MarketsFeature() {
  const router = useRouter()
  const { cluster } = useAppCluster()
  const insets = useSafeAreaInsets()
  const { data, isLoading, isError, error, refetch, isRefetching, dataUpdatedAt } = useMarkets()
  const [query, setQuery] = useState('')

  const assets = (data?.assets ?? []).filter(
    (a) =>
      a.ticker.toLowerCase().includes(query.toLowerCase()) ||
      a.name.toLowerCase().includes(query.toLowerCase()),
  )

  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : null

  return (
    <View className="flex-1 bg-ivory">
      {/* Screen header */}
      <View className="flex-row items-end justify-between px-5 pb-4" style={{ paddingTop: insets.top + 12 }}>
        <View>
          <Text className="text-[30px] font-bold tracking-tight text-ink">Markets</Text>
          <Text className="mt-1 text-[14px] text-slate">Tokenized stocks, in context.</Text>
        </View>
        <NetworkBadge label={cluster.label} />
      </View>

      {/* Search */}
      <View className="px-5 pb-3">
        <View className="flex-row items-center gap-2.5 rounded-2xl border border-border bg-white px-4" style={{ height: 46 }}>
          <Ionicons name="search-outline" size={17} color="#697386" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search ticker or name"
            placeholderTextColor="#9AA1AE"
            className="flex-1 text-[15px] text-ink"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* List / states */}
      {isLoading ? (
        <LoadingView label="Loading markets…" />
      ) : isError ? (
        <StateView title="Couldn't load markets" hint={String(error)} />
      ) : assets.length === 0 ? (
        <StateView title="No assets match" hint={`Nothing found for “${query}”.`} />
      ) : (
        <FlatList
          data={assets}
          keyExtractor={(item) => item.ticker}
          contentContainerClassName="px-5 pb-6"
          renderItem={({ item }: { item: AssetQuote }) => (
            <AssetCard item={item} onPress={() => item.mint && router.push(`/asset/${item.mint}`)} />
          )}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor="#365CF5" />
          }
          ListFooterComponent={
            <View className="items-center gap-1 pb-2 pt-4">
              <Text className="text-[11px] text-slate">Data: {DATA_SOURCE}</Text>
              {lastUpdated ? <Text className="text-[11px] text-slate/70">Updated {lastUpdated}</Text> : null}
            </View>
          }
        />
      )}
    </View>
  )
}
