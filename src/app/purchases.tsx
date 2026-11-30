import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Badge, Button, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { purchaseService } from '@/services/purchaseService';
import type { PurchaseStatus } from '@/types';

const statusTone: Record<PurchaseStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  received: 'success',
  cancelled: 'danger',
};
const statusLabel: Record<PurchaseStatus, string> = {
  pending: 'Menunggu',
  received: 'Diterima',
  cancelled: 'Dibatalkan',
};

export default function OwnerPurchases() {
  const router = useRouter();
  const purchases = useQuery({ queryKey: ['purchases'], queryFn: () => purchaseService.listPurchases() });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={purchases.isRefetching} onRefresh={() => { void purchases.refetch(); }} tintColor={colors.primary} />}
    >
      <Header
        title="Pembelian"
        subtitle="Pesanan barang ke supplier"
        showBack
        right={<Button title="Buat" icon="add" size="sm" onPress={() => router.push('/purchase/new')} />}
      />

      {purchases.isLoading ? (
        <LoadingState />
      ) : purchases.error ? (
        <ErrorState message={(purchases.error as Error).message} onRetry={() => purchases.refetch()} />
      ) : purchases.data && purchases.data.length > 0 ? (
        purchases.data.map((p) => (
          <Card key={p.id} onPress={() => router.push(`/purchase/${p.id}`)} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text variant="title">{p.supplier?.name ?? 'Supplier'}</Text>
                <Text variant="bodySm">{p.invoice_number ? `No. ${p.invoice_number}` : 'Tanpa nomor invoice'}</Text>
                <Text variant="caption">{formatDateTime(p.created_at)}</Text>
              </View>
              <View style={styles.right}>
                <Badge label={statusLabel[p.status]} tone={statusTone[p.status]} />
                <Text variant="label" color={colors.primaryDark} style={styles.total}>
                  {formatCurrency(p.total)}
                </Text>
              </View>
            </View>
          </Card>
        ))
      ) : (
        <EmptyState
          icon="cart-outline"
          title="Belum ada pembelian"
          message="Buat pesanan pembelian untuk menambah stok dari supplier."
          actionLabel="Buat Pembelian"
          onAction={() => router.push('/purchase/new')}
        />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1 },
  right: { alignItems: 'flex-end', gap: spacing.xs },
  total: { marginTop: spacing.xs },
  bottomSpace: { height: spacing['3xl'] },
});
