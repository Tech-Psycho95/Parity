import type { PropsWithChildren, ReactNode } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

export function Card({ children, className = '', style }: PropsWithChildren<{ className?: string; style?: object }>) {
  return (
    <View
      style={[{ borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF', shadowColor: '#101827', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }, style]}
      className={`p-5 ${className}`}
    >
      {children}
    </View>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text className="text-[13px] font-bold uppercase tracking-[0.14em] text-slate">{children}</Text>
  )
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => ({
        backgroundColor: disabled || loading ? '#9AA6F8' : pressed ? '#2A4AD4' : '#365CF5',
        borderRadius: 999,
        paddingVertical: 14,
        alignItems: 'center',
        opacity: disabled ? 0.7 : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text className="text-[15px] font-bold text-white">{label}</Text>
      )}
    </Pressable>
  )
}

export function MetricRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View className="flex-row items-center justify-between py-[7px]">
      <Text className="text-[14px] text-slate">{label}</Text>
      <Text style={valueColor ? { color: valueColor } : undefined} className="text-[14px] font-semibold text-ink">
        {value}
      </Text>
    </View>
  )
}

export function PriceText({ value, size = 'xl' }: { value: string; size?: 'xl' | 'xxl' }) {
  return (
    <Text
      className={`font-bold tracking-tight text-ink ${size === 'xxl' ? 'text-[40px] leading-[44px]' : 'text-[28px] leading-[32px]'}`}
      style={{ fontVariant: ['tabular-nums'] }}
    >
      {value}
    </Text>
  )
}

export function StateView({ title, hint }: { title: string; hint?: string }) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <Text className="text-center text-[15px] font-semibold text-ink">{title}</Text>
      {hint ? <Text className="mt-2 text-center text-[13px] leading-relaxed text-slate">{hint}</Text> : null}
    </View>
  )
}

export function LoadingView({ label = 'Loading…' }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center py-16">
      <ActivityIndicator color="#365CF5" size="large" />
      <Text className="mt-4 text-[13px] text-slate">{label}</Text>
    </View>
  )
}
