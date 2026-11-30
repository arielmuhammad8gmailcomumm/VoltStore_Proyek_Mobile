import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Badge, Card, EmptyState, ErrorState, Header, LoadingState, Screen, SegmentedControl, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { salesService } from '@/services/salesService';
import { useState } from 'react';

const PAYMENT_LABEL: Record<string, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
  debit: 'Debit',
};

export default function OwnerSales() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled'>('all');

  const sales = useQuery({
    queryKey: ['sales', filter],
    queryFn: async () => {
      const all = await salesService.listSales(200);
      return filter === 'all' ? all : all.filter((s) => s.status === filter);
    },
  });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={sales.isRefetching} onRefresh={() => { void sales.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Riwayat Penjualan" subtitle="Seluruh transaksi kasir" showBack />

      <SegmentedControl
        options={[
          { label: 'Semua', value: 'all' },
          { label: 'Selesai', value: 'completed' },
          { label: 'Dibatalkan', value: 'cancelled' },
        ]}
        value={filter}
        onChange={setFilter}
        style={styles.segmented}
      />

      {sales.isLoading ? (
        <LoadingState />
      ) : sales.error ? (
        <ErrorState message={(sales.error as Error).message} onRetry={() => sales.refetch()} />
      ) : sales.data && sales.data.length > 0 ? (
        sales.data.map((s) => (
          <Card key={s.id} onPress={() => router.push(`/sale/${s.id}`)} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text variant="title">{formatCurrency(s.total)}</Text>
                <Text variant="bodySm">{PAYMENT_LABEL[s.payment_method] ?? s.payment_method}</Text>
                <Text variant="caption">{formatDateTime(s.created_at)}</Text>
              </View>
              <Badge label={s.status === 'completed' ? 'Selesai' : 'Dibatalkan'} tone={s.status === 'completed' ? 'success' : 'danger'} />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="receipt-outline" title="Belum ada transaksi" />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmented: { marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  info: { flex: 1 },
  bottomSpace: { height: spacing['3xl'] },
});
