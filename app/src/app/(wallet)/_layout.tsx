import { Stack } from 'expo-router/stack'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { NetworkBadge } from '@/features/parity/ui/badges'

const HEADER_STYLE = {
  headerStyle: { backgroundColor: '#F6F5F1' },
  headerTitleStyle: { color: '#101827', fontWeight: '700' as const, fontSize: 17 },
  headerShadowVisible: false,
  headerTintColor: '#365CF5',
}

function HeaderRight() {
  const { cluster } = useAppCluster()
  return <NetworkBadge label={cluster.label} />
}

export default function WalletLayout() {
  return (
    <Stack
      screenOptions={{
        gestureEnabled: true,
        contentStyle: { backgroundColor: '#F6F5F1' },
        ...HEADER_STYLE,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          title: 'Markets',
        }}
      />
      <Stack.Screen
        name="asset/[mint]"
        options={{
          headerTitle: 'Asset',
          title: 'Asset',
          headerRight: HeaderRight,
        }}
      />
      <Stack.Screen
        name="activity"
        options={{
          headerTitle: 'Activity',
          title: 'Activity',
          headerRight: HeaderRight,
        }}
      />
    </Stack>
  )
}
