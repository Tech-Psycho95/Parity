import { Pressable, Text, View } from 'react-native'

import { formatUsd, formatCompact, type AssetQuote } from '@/features/parity/api'
import { GradeBadge, StatusBadge } from '@/features/parity/ui/badges'
import { Card } from '@/features/parity/ui/primitives'

export function AssetCard({ item, onPress }: { item: AssetQuote; onPress: () => void }) {
  const change = item.change24hPct
  const changeColor = change === null ? '#697386' : change >= 0 ? '#15803D' : '#B91C1C'
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}>
      <Card className="mb-3 !p-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-[17px] font-bold tracking-tight text-ink">{item.ticker}</Text>
            <Text className="mt-0.5 text-[12px] text-slate" numberOfLines={1}>
              {item.name}
            </Text>
          </View>
          <StatusBadge badge={item.badge} />
        </View>
        <View className="mt-4 flex-row items-end justify-between">
          <Text
            className="text-[30px] font-bold leading-[34px] tracking-tight text-ink"
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {formatUsd(item.priceUsd)}
          </Text>
          <Text style={{ color: changeColor }} className="text-[14px] font-bold" >
            {change === null ? '—' : `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`}
          </Text>
        </View>
        <View className="mt-3 flex-row items-center justify-between border-t border-border pt-3">
          <Text className="text-[12px] text-slate">
            Liquidity {formatCompact(item.liquidityUsd)}
          </Text>
          <GradeBadge grade={item.liquidityGrade} />
        </View>
        {item.stale ? (
          <Text className="mt-2 text-[11px] font-medium text-watch">Last-known data (source unavailable)</Text>
        ) : null}
      </Card>
    </Pressable>
  )
}
