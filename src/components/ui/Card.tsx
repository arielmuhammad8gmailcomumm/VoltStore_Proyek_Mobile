import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, elevation, radius, spacing } from '@/constants/theme';

export interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevationLevel?: keyof typeof elevation;
}

/**
 * Kartu serbaguna. PENTING: `style` (mis. `width: '31%'`) diterapkan pada
 * elemen terluar (View atau Pressable) agar persentase lebar bekerja benar
 * ketika kartu menjadi item flex (mis. grid). Sebelumnya style hanya menempel
 * ke elemen dalam sehingga lebar persen kolaps.
 */
export function Card({ children, onPress, style, padded = true, elevationLevel = 'sm' }: CardProps) {
  const baseStyle = [styles.card, padded && styles.padded, elevation[elevationLevel], style];

  if (!onPress) {
    return <View style={baseStyle}>{children}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.surfaceAlt }}
      style={({ pressed }) => [baseStyle, pressed ? styles.pressed : null]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: { padding: spacing.lg },
  pressed: { opacity: 0.9 },
});
