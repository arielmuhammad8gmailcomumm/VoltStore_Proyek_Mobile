import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, radius, spacing } from '@/constants/theme';
import { Text } from './Text';
import { Button } from './Button';

export function LoadingState({ message = 'Memuat data…' }: { message?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text variant="bodySm" style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

export interface EmptyStateProps {
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = 'file-tray-outline', title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.center}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={30} color={colors.textMuted} />
      </View>
      <Text variant="title" align="center">
        {title}
      </Text>
      {message ? (
        <Text variant="bodySm" align="center" style={styles.text}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="outline" style={styles.action} />
      ) : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconWrap, { backgroundColor: colors.dangerLight }]}>
        <Ionicons name="alert-circle" size={30} color={colors.danger} />
      </View>
      <Text variant="title" align="center">
        Terjadi Kesalahan
      </Text>
      <Text variant="bodySm" align="center" style={styles.text}>
        {message}
      </Text>
      {onRetry ? <Button title="Coba Lagi" onPress={onRetry} variant="outline" icon="refresh" style={styles.action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
    minHeight: 220,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  text: { marginTop: spacing.xs },
  action: { marginTop: spacing.lg },
});
