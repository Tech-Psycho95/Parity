import { Platform } from 'react-native'
import { createMMKV, type MMKV } from 'react-native-mmkv'
import { createClusterStore, type ClusterStore } from '@/features/cluster/data-access/cluster-store'
import { createMmkvCache } from '@/features/cluster/data-access/mmkv-cache'

export const APP_CLUSTER_STORAGE_KEY = 'wallet-ui:cluster'
export const APP_STORAGE_ID = 'app'

// Web/SSR has no native storage; use an in-memory shim so server prerendering
// does not crash. Native platforms use MMKV as before.
function createStorage(): MMKV {
  if (Platform.OS === 'web') {
    const mem = new Map<string, string>()
    return {
      getString: (key: string) => mem.get(key),
      set: (key: string, value: string) => void mem.set(key, value),
      remove: (key: string) => void mem.delete(key),
    } as unknown as MMKV
  }
  return createMMKV({ id: APP_STORAGE_ID })
}

const storage = createStorage()

export interface ClusterProviderConfig {
  store: ClusterStore
}

export function createClusterProps(): ClusterProviderConfig {
  const store = createClusterStore({
    cache: createMmkvCache({ storage, storageKey: APP_CLUSTER_STORAGE_KEY }),
  })
  return { store }
}
