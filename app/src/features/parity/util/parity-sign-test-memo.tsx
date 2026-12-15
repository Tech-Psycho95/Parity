import type { Account, useMobileWallet } from '@wallet-ui/react-native-kit'
import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'
import {
  address,
  appendTransactionMessageInstruction,
  assertIsFullySignedTransaction,
  assertIsTransactionWithBlockhashLifetime,
  assertIsTransactionWithinSizeLimit,
  compileTransaction,
  compileTransactionMessage,
  createTransactionMessage,
  getSignatureFromTransaction,
  getTransactionCodec,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/kit'
import { getAddMemoInstruction } from '@solana-program/memo'

/**
 * Stage 0 test: build a memo-only transaction, request a signature over MWA,
 * and return the signature. Sign-only (not sent), so no fee-payer balance
 * assertion is required here. The real trade flow (Stage 5) will add
 * fee-payer, mint and program-id validation before signing.
 */
export async function paritySignTestMemo({
  account,
  client,
  signTransactions,
  text,
}: {
  account: Account
  client: SolanaClient
  signTransactions: ReturnType<typeof useMobileWallet>['signTransactions']
  text: string
}) {
  const { value: latestBlockhash } = await client.rpc.getLatestBlockhash({ commitment: 'confirmed' }).send()
  const feePayer = address(account.address)
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (transactionMessage) => setTransactionMessageFeePayer(feePayer, transactionMessage),
    (transactionMessage) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, transactionMessage),
    (transactionMessage) =>
      appendTransactionMessageInstruction(getAddMemoInstruction({ memo: text }), transactionMessage),
  )

  const transaction = compileTransaction(message)
  const signedTransactionResult = await signTransactions(transaction)
  const transactionCodec = getTransactionCodec()
  const signedTransaction = Object.freeze({
    ...transactionCodec.decode(transactionCodec.encode(signedTransactionResult)),
    lifetimeConstraint: transaction.lifetimeConstraint,
  })

  assertIsFullySignedTransaction(signedTransaction)
  assertIsTransactionWithinSizeLimit(signedTransaction)
  assertIsTransactionWithBlockhashLifetime(signedTransaction)

  const signature = getSignatureFromTransaction(signedTransaction)
  if (!signature) {
    throw new Error('Transaction signed but no signature was returned by the wallet adapter.')
  }

  return signature
}
