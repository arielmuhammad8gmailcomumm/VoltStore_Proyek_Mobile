import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/utils';
import { auditService } from '@/services/auditService';

const ACTION_LABEL: Record<string, string> = {
  'sale.completed': 'Transaksi dibuat',
  'sale.cancelled': 'Transaksi dibatalkan',
  'cancellation.requested': 'Pengajuan pembatalan',
  'cancellation.approved': 'Pembatalan disetujui',
  'cancellation.rejected': 'Pembatalan ditolak',
  'purchase.received': 'Barang diterima',
  'stock.opname': 'Stock opname',
  'stock_correction.requested': 'Pengajuan koreksi stok',
  'stock_correction.approved': 'Koreksi stok disetujui',
  'stock_correction.rejected': 'Koreksi stok ditolak',
  'product.price_changed': 'Perubahan harga produk',
};

export default function OwnerAudit() {
  const logs = useQuery({ queryKey: ['audit-logs'], queryFn: () => auditService.listAuditLogs(150) });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={logs.isRefetching} onRefresh={() => { void logs.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Audit Log" subtitle="Riwayat aktivitas penting" showBack />

      {logs.isLoading ? (
        <LoadingState />
      ) : logs.error ? (
        <ErrorState message={(logs.error as Error).message} onRetry={() => logs.refetch()} />
      ) : logs.data && logs.data.length > 0 ? (
        logs.data.map((log) => (
          <Card key={log.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.icon}>
                <Ionicons name="pulse-outline" size={18} color={colors.primary} />
              </View>
              <View style={styles.body}>
                <Text variant="label" color={colors.text}>
                  {ACTION_LABEL[log.action] ?? log.action}
                </Text>
                <Text variant="bodySm">
                  {log.user?.full_name ?? 'Sistem'} • {log.entity}
                </Text>
                <Text variant="caption">{formatDateTime(log.created_at)}</Text>
              </View>
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="document-text-outline" title="Belum ada aktivitas" />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  bottomSpace: { height: spacing['3xl'] },
});
