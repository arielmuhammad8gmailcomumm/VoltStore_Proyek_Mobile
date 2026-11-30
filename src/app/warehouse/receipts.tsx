import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Badge, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { purchaseService } from '@/services/purchaseService';

export default function WarehouseReceipts() {
  const router = useRouter();
  const purchases = useQuery({ queryKey: ['purchases'], queryFn: () => purchaseService.listPurchases() });

  const pending = (purchases.data ?? []).filter((p) => p.status === 'pending');
  const others = (purchases.data ?? []).filter((p) => p.status !== 'pending');

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={purchases.isRefetching} onRefresh={() => { void purchases.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Penerimaan Barang" subtitle="Pembelian yang menunggu diterima" />

      {purchases.isLoading ? (
        <LoadingState />
      ) : purchases.error ? (
        <ErrorState message={(purchases.error as Error).message} onRetry={() => purchases.refetch()} />
      ) : pending.length === 0 && others.length === 0 ? (
        <EmptyState icon="download-outline" title="Tidak ada pembelian" message="Belum ada pesanan dari Owner." />
      ) : (
        <>
          {pending.length > 0 ? <Text variant="label" style={styles.groupTitle}>Menunggu Diterima</Text> : null}
          {pending.map((p) => (
            <Card key={p.id} onPress={() => router.push(`/purchase/${p.id}`)} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.info}>
                  <Text variant="title">{p.supplier?.name ?? 'Supplier'}</Text>
                  <Text variant="bodySm">{p.invoice_number ? `No. ${p.invoice_number}` : 'Tanpa invoice'}</Text>
                  <Text variant="caption">{formatDateTime(p.created_at)}</Text>
                </View>
                <View style={styles.right}>
                  <Badge label="Menunggu" tone="warning" />
                  <Text variant="label" color={colors.primaryDark} style={styles.total}>
                    {formatCurrency(p.total)}
                  </Text>
                </View>
              </View>
            </Card>
          ))}

          {others.length > 0 ? <Text variant="label" style={styles.groupTitle}>Riwayat</Text> : null}
          {others.map((p) => (
            <Card key={p.id} onPress={() => router.push(`/purchase/${p.id}`)} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.info}>
                  <Text variant="title">{p.supplier?.name ?? 'Supplier'}</Text>
                  <Text variant="caption">{formatDateTime(p.received_at ?? p.created_at)}</Text>
                </View>
                <Badge label={p.status === 'received' ? 'Diterima' : 'Dibatalkan'} tone={p.status === 'received' ? 'success' : 'danger'} />
              </View>
            </Card>
          ))}
        </>
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  groupTitle: { marginTop: spacing.md, marginBottom: spacing.sm, color: colors.text },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  info: { flex: 1 },
  right: { alignItems: 'flex-end', gap: spacing.xs },
  total: { marginTop: spacing.xs },
  bottomSpace: { height: spacing['3xl'] },
});
