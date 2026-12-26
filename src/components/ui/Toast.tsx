import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, elevation, radius, spacing } from '@/constants/theme';
import { useToastStore, type ToastType } from '@/stores/toast';
import { Text } from './Text';

const toneMap: Record<ToastType, { bg: string; icon: React.ComponentProps<typeof Ionicons>['name']; fg: string }> = {
  success: { bg: colors.success, icon: 'checkmark-circle', fg: colors.white },
  error: { bg: colors.danger, icon: 'close-circle', fg: colors.white },
  info: { bg: colors.text, icon: 'information-circle', fg: colors.white },
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View pointerEvents="box-none" style={[styles.host, { top: insets.top + spacing.sm }]}>
      {toasts.map((t) => {
        const tone = toneMap[t.type];
        return (
          <View
            key={t.id}
            accessible
            accessibilityRole="alert"
            accessibilityLiveRegion="assertive"
            style={[styles.toast, elevation.lg, { backgroundColor: tone.bg }]}
          >
            <Ionicons name={tone.icon} size={18} color={tone.fg} />
            <Text variant="bodySm" color={tone.fg} style={styles.message}>
              {t.message}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.sm,
    zIndex: 1000,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  message: { flex: 1 },
});
