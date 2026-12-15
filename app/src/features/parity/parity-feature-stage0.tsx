import { useState } from 'react'
import { Text, View } from 'react-native'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useMutation } from '@tanstack/react-query'
import { Button, Card } from 'heroui-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { paritySignTestMemo } from '@/features/parity/util/parity-sign-test-memo'

/**
 * Stage 0 test screen: prove MWA connect + sign works on device.
 * Nothing else.
 */
export function ParityFeatureStage0() {
  const wallet = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { account, connect } = wallet
  const [signature, setSignature] = useState<string | null>(null)

  const signMemo = useMutation({
    mutationFn: () =>
      paritySignTestMemo({
        account: account!,
        client,
        signTransactions: wallet.signTransactions,
        text: `Parity Stage 0 test memo | cluster: ${cluster.id} | ts: ${new Date().toISOString()}`,
      }),
    onSuccess: (sig) => setSignature(sig),
  })

  return (
    <View className="gap-6">
      <Card className="gap-2 p-5">
        <Card.Title className="text-2xl font-bold">Parity — Stage 0</Card.Title>
        <Card.Description>
          Mobile Wallet Adapter test: connect a wallet, then sign a test memo transaction (devnet).
        </Card.Description>
      </Card>

      <Card className="gap-2 p-5">
        <Card.Title>Wallet</Card.Title>
        <Card.Description>
          {account ? `Connected: ${ellipsify(account.address)} · cluster: ${cluster.label}` : 'Not connected'}
        </Card.Description>
        {account ? null : (
          <WalletUiConnectButton connect={connect} size="lg">
            Connect wallet
          </WalletUiConnectButton>
        )}
      </Card>

      {account ? (
        <Card className="gap-2 p-5">
          <Card.Title>Sign test memo (devnet)</Card.Title>
          <Card.Description>
            Builds a memo-only transaction and asks the wallet to sign it via MWA. Not sent to the network.
          </Card.Description>
          <Button
            variant="primary"
            className="mt-2"
            onPress={() => signMemo.mutate()}
            isDisabled={signMemo.isPending}
          >
            {signMemo.isPending ? 'Signing…' : 'Sign test memo (devnet)'}
          </Button>
          {signMemo.isError ? (
            <Text className="mt-2 text-red-500">Error: {String(signMemo.error)}</Text>
          ) : null}
          {signature ? (
            <Text className="mt-2 text-emerald-500" selectable>
              Signed ✓ {ellipsify(signature, 12)}
            </Text>
          ) : null}
        </Card>
      ) : null}
    </View>
  )
}
