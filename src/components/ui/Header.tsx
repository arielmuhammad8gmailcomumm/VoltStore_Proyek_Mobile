import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { colors, radius, spacing, touchTarget, typography } from '@/constants/theme';
import { Text } from './Text';

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Header({ title, subtitle, showBack = false, onBack, right, style }: HeaderProps) {
  const router = useRouter();
  const handleBack = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));

  return (
    <View style={[styles.header, style]}>
      {showBack ? (
        <Pressable onPress={handleBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Kembali" hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      ) : null}
      <View style={styles.titleWrap}>
        {title ? (
          <Text variant="title" numberOfLines={1}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="caption" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  back: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  titleWrap: { flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontSize: typography.lg },
});
