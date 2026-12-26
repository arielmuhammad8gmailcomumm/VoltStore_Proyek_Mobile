import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, elevation, radius, spacing } from '@/constants/theme';
import { Text } from './Text';

export interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  tone?: string;
  hint?: string;
  style?: StyleProp<ViewStyle>;
}

export function StatCard({ label, value, icon, tone = colors.primary, hint, style }: StatCardProps) {
  return (
    <View style={[styles.card, elevation.sm, style]}>
      <View style={[styles.iconWrap, { backgroundColor: `${tone}1A` }]}>
        <Ionicons name={icon} size={18} color={tone} />
      </View>
      <Text variant="caption" style={styles.label}>
        {label}
      </Text>
      <Text variant="h3" numberOfLines={1} adjustsFontSizeToFit style={styles.value}>
        {value}
      </Text>
      {hint ? <Text variant="caption">{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  label: { marginBottom: 2 },
  value: { marginBottom: 2 },
});
