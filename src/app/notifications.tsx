import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/utils';
import { notificationService } from '@/services/notificationService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';
import type { NotificationType } from '@/types';

const typeIcon: Record<NotificationType, React.ComponentProps<typeof Ionicons>['name']> = {
  stock_low: 'warning-outline',
  approval: 'shield-checkmark-outline',
  general: 'notifications-outline',
};

const typeTone: Record<NotificationType, string> = {
  stock_low: colors.warning,
  approval: colors.primary,
  general: colors.info,
};

export default function NotificationsScreen() {
  const qc = useQueryClient();
  const notifications = useQuery({ queryKey: ['notifications'], queryFn: () => notificationService.listNotifications() });

  const markAll = async () => {
    try {
      await notificationService.markAllRead();
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread'] });
      toast('Semua notifikasi ditandai terbaca.', 'success');
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  const openItem = async (id: string, isRead: boolean) => {
    if (isRead) return;
    try {
      await notificationService.markRead(id);
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications-unread'] });
    } catch {
      /* abaikan */
    }
  };

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={notifications.isRefetching} onRefresh={() => { void notifications.refetch(); }} tintColor={colors.primary} />}
    >
      <Header
        title="Notifikasi"
        showBack
        right={notifications.data && notifications.data.some((n) => !n.is_read) ? <Button title="Tandai" size="sm" variant="ghost" onPress={markAll} /> : undefined}
      />

      {notifications.isLoading ? (
        <LoadingState />
      ) : notifications.error ? (
        <ErrorState message={(notifications.error as Error).message} onRetry={() => notifications.refetch()} />
      ) : notifications.data && notifications.data.length > 0 ? (
        notifications.data.map((n) => (
          <Card key={n.id} onPress={() => openItem(n.id, n.is_read)} style={[styles.card, !n.is_read && styles.unread]}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: `${typeTone[n.type]}1A` }]}>
                <Ionicons name={typeIcon[n.type]} size={18} color={typeTone[n.type]} />
              </View>
              <View style={styles.body}>
                <Text variant="label" color={colors.text}>
                  {n.title}
                </Text>
                <Text variant="bodySm">{n.body}</Text>
                <Text variant="caption">{formatDateTime(n.created_at)}</Text>
              </View>
              {!n.is_read ? <View style={styles.dot} /> : null}
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="notifications-off-outline" title="Tidak ada notifikasi" message="Notifikasi stok kritis & approval akan tampil di sini." />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  unread: { borderColor: colors.primary, borderWidth: 1.5 },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.danger },
  bottomSpace: { height: spacing['3xl'] },
});
