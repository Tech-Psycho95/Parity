import { Text, View } from 'react-native'
import type { ParityBadge } from '@/features/parity/api'

const BADGE_STYLE: Record<ParityBadge, { bg: string; fg: string }> = {
  'In line': { bg: '#E7F6EC', fg: '#15803D' },
  Watch: { bg: '#FCF1E3', fg: '#B45309' },
  Dislocated: { bg: '#FBEAEA', fg: '#B91C1C' },
  'Not comparable': { bg: '#EFF0F2', fg: '#6B7280' },
}

export function StatusBadge({ badge }: { badge: ParityBadge | null }) {
  const kind = badge ?? 'Not comparable'
  const { bg, fg } = BADGE_STYLE[kind]
  return (
    <View
      style={{ backgroundColor: bg }}
      className="flex-row items-center gap-1.5 self-start rounded-full px-2.5 py-1"
    >
      <View style={{ backgroundColor: fg }} className="h-1.5 w-1.5 rounded-full" />
      <Text style={{ color: fg }} className="text-[11px] font-semibold tracking-wide">
        {kind}
      </Text>
    </View>
  )
}

export function NetworkBadge({ label }: { label: string }) {
  const isDevnet = label.toLowerCase().includes('devnet')
  return (
    <View className="flex-row items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1">
      <View className={`h-1.5 w-1.5 rounded-full ${isDevnet ? 'bg-cobalt' : 'bg-off'}`} />
      <Text className="text-[11px] font-semibold text-ink">{label}</Text>
    </View>
  )
}

const GRADE_STYLE: Record<string, { bg: string; fg: string }> = {
  A: { bg: '#E7F6EC', fg: '#15803D' },
  B: { bg: '#EFF4FF', fg: '#365CF5' },
  C: { bg: '#FCF1E3', fg: '#B45309' },
  D: { bg: '#EFF0F2', fg: '#6B7280' },
}

export function GradeBadge({ grade }: { grade: string | null }) {
  const g = grade ?? 'D'
  const { bg, fg } = GRADE_STYLE[g] ?? GRADE_STYLE.D
  return (
    <View style={{ backgroundColor: bg }} className="rounded-md px-1.5 py-0.5">
      <Text style={{ color: fg }} className="text-[11px] font-bold">
        {g}
      </Text>
    </View>
  )
}
