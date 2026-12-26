import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Badge, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text, type BadgeTone } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/utils';
import { inventoryService } from '@/services/inventoryService';
import type { StockMovementType } from '@/types';

const typeLabel: Record<StockMovementType, string> = {
  initial: 'Stok awal',
  in: 'Barang masuk',
  out: 'Barang keluar',
  adjustment: 'Penyesuaian',
  opname: 'Stock opname',
};

const typeTone: Record<StockMovementType, BadgeTone> = {
  initial: 'neutral',
  in: 'success',
  out: 'danger',
  adjustment: 'info',
  opname: 'warning',
};

const typeIcon: Record<StockMovementType, React.ComponentProps<typeof Ionicons>['name']> = {
  initial: 'flag-outline',
  in: 'arrow-down-circle-outline',
  out: 'arrow-up-circle-outline',
  adjustment: 'options-outline',
  opname: 'clipboard-outline',
};

export default function WarehouseMovements() {
  const movements = useQuery({ queryKey: ['stock-movements'], queryFn: () => inventoryService.listStockMovements() });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={movements.isRefetching} onRefresh={() => { void movements.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Riwayat Stok" subtitle="Pergerakan barang masuk & keluar" showBack />

      {movements.isLoading ? (
        <LoadingState />
      ) : movements.error ? (
        <ErrorState message={(movements.error as Error).message} onRetry={() => movements.refetch()} />
      ) : movements.data && movements.data.length > 0 ? (
        movements.data.map((m) => (
          <Card key={m.id} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.icon}>
                <Ionicons name={typeIcon[m.movement_type]} size={18} color={colors.primary} />
              </View>
              <View style={styles.body}>
                <Text variant="label" color={colors.text}>
                  {m.product?.name ?? 'Produk'}
                </Text>
                <Text variant="bodySm">
                  {typeLabel[m.movement_type]} • {m.quantity > 0 ? '+' : ''}
                  {m.quantity} {m.product?.unit ?? ''}
                </Text>
                <Text variant="caption">{formatDateTime(m.created_at)}</Text>
              </View>
              <Badge label={typeLabel[m.movement_type]} tone={typeTone[m.movement_type]} />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="time-outline" title="Belum ada pergerakan stok" />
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
