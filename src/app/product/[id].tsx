import { Alert, RefreshControl, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Badge, Button, Card, Divider, ErrorState, Header, ListItem, LoadingState, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { stockLabel, stockTone } from '@/features/products/common';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import { inventoryService } from '@/services/inventoryService';
import { productService } from '@/services/productService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const movementLabel: Record<string, string> = {
  initial: 'Stok awal',
  in: 'Barang masuk',
  out: 'Barang keluar',
  adjustment: 'Penyesuaian',
  opname: 'Stock opname',
};

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { role } = useAuth();

  const product = useQuery({ queryKey: ['product', id], queryFn: () => productService.getProduct(String(id)) });
  const movements = useQuery({
    queryKey: ['product-movements', id],
    queryFn: () => inventoryService.listStockMovements(String(id)),
  });

  const canSeeCost = role === 'owner';

  const confirmDelete = () => {
    Alert.alert('Nonaktifkan Produk', 'Produk akan dinonaktifkan (tidak dihapus permanen dari riwayat).', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Nonaktifkan',
        style: 'destructive',
        onPress: async () => {
          try {
            await productService.setProductActive(String(id), false);
            toast('Produk dinonaktifkan.', 'success');
            qc.invalidateQueries({ queryKey: ['products'] });
            router.back();
          } catch (err) {
            toast(mapError(err).message, 'error');
          }
        },
      },
    ]);
  };

  if (product.isLoading) {
    return (
      <Screen>
        <Header title="Produk" showBack />
        <LoadingState />
      </Screen>
    );
  }

  if (product.error || !product.data) {
    return (
      <Screen>
        <Header title="Produk" showBack />
        <ErrorState message={(product.error as Error)?.message ?? 'Produk tidak ditemukan'} onRetry={() => product.refetch()} />
      </Screen>
    );
  }

  const p = product.data;

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={product.isRefetching} onRefresh={() => { void product.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Detail Produk" subtitle={p.category?.name ?? 'Tanpa kategori'} showBack />

      <Card style={styles.mainCard}>
        <View style={styles.titleRow}>
          <Text variant="h3" style={styles.name}>
            {p.name}
          </Text>
          <Badge label={stockLabel(p)} tone={stockTone(p)} />
        </View>
        {p.brand ? <Text variant="bodySm">{p.brand}</Text> : null}
        {p.specification ? <Text variant="bodySm">{p.specification}</Text> : null}
        <Divider />
        <View style={styles.grid}>
          <Info label="Harga Jual" value={formatCurrency(p.sale_price)} />
          {canSeeCost ? <Info label="Harga Modal" value={formatCurrency(p.cost_price)} /> : null}
          <Info label="Stok" value={`${formatNumber(p.stock_quantity)} ${p.unit}`} />
          <Info label="Stok Minimum" value={`${formatNumber(p.min_stock)} ${p.unit}`} />
          <Info label="Satuan" value={p.unit} />
          <Info label="Barcode" value={p.barcode ?? '—'} />
        </View>
        {!p.is_active ? <Badge label="Nonaktif" tone="danger" style={styles.inactive} /> : null}
      </Card>

      {role === 'owner' ? (
        <View style={styles.actions}>
          <Button title="Edit Produk" icon="create-outline" onPress={() => router.push({ pathname: '/product/new', params: { id: p.id } })} style={styles.actionBtn} />
          <Button title="Nonaktifkan" variant="danger" icon="trash-outline" onPress={confirmDelete} style={styles.actionBtn} />
        </View>
      ) : role === 'warehouse' ? (
        <Button
          title="Ajukan Koreksi Stok"
          icon="swap-horizontal-outline"
          variant="outline"
          onPress={() => router.push('/stock-opname')}
          fullWidth
          style={styles.singleAction}
        />
      ) : null}

      {role !== 'cashier' ? (
        <>
          <Text variant="h3" style={styles.sectionTitle}>
            Riwayat Pergerakan Stok
          </Text>
          <Card padded={false} style={styles.listCard}>
            {movements.data && movements.data.length > 0 ? (
              movements.data.slice(0, 20).map((m, i) => (
                <View key={m.id}>
                  {i > 0 ? <View style={styles.sep} /> : null}
                  <ListItem
                    title={movementLabel[m.movement_type] ?? m.movement_type}
                    subtitle={formatDateTime(m.created_at)}
                    leading={
                      <View style={styles.moveIcon}>
                        <Ionicons
                          name={m.quantity >= 0 ? 'arrow-down-outline' : 'arrow-up-outline'}
                          size={16}
                          color={m.quantity >= 0 ? colors.success : colors.danger}
                        />
                      </View>
                    }
                    trailing={
                      <Text variant="label" color={m.quantity >= 0 ? colors.success : colors.danger}>
                        {m.quantity > 0 ? '+' : ''}
                        {m.quantity}
                      </Text>
                    }
                  />
                </View>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <Text variant="bodySm" align="center">
                  Belum ada pergerakan stok.
                </Text>
              </View>
            )}
          </Card>
        </>
      ) : null}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <Text variant="caption">{label}</Text>
      <Text variant="label" color={colors.text}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mainCard: { marginBottom: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  name: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  infoItem: { minWidth: '40%' },
  inactive: { marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  actionBtn: { flex: 1 },
  singleAction: { marginBottom: spacing.lg },
  sectionTitle: { marginBottom: spacing.sm },
  listCard: { overflow: 'hidden', marginBottom: spacing.lg },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: spacing.lg },
  moveIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyWrap: { paddingVertical: spacing.lg },
  bottomSpace: { height: spacing['3xl'] },
});
