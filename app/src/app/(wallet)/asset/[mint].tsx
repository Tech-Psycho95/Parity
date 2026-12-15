import { useLocalSearchParams } from 'expo-router'

import { AssetDetailFeature } from '@/features/parity/asset-detail-feature'

export default function AssetDetail() {
  const { mint } = useLocalSearchParams<{ mint: string }>()
  if (!mint) return null
  return <AssetDetailFeature mint={mint} />
}
