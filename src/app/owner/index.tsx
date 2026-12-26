import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  ListItem,
  LoadingState,
  Screen,
  StatCard,
  Text,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { formatCurrency, formatNumber, displayName } from '@/lib/utils';
import { productService } from '@/services/productService';
import { reportService } from '@/services/reportService';
import { notificationService } from '@/services/notificationService';

export default function OwnerDashboard() {
  const { profile } = useAuth();
  const router = useRouter();

  const dashboard = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: () => reportService.getOwnerDashboard(),
  });

  const topProducts = useQuery({
    queryKey: ['top-products', 7],
    queryFn: () => reportService.getTopProducts(7),
  });

  const lowStock = useQuery({
    queryKey: ['low-stock'],
    queryFn: () => productService.listProducts({ onlyLowStock: true }),
  });

  const unread = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => notificationService.unreadCount(),
  });

  const loading = dashboard.isLoading || topProducts.isLoading || lowStock.isLoading;
  const error = dashboard.error ?? topProducts.error ?? lowStock.error;

  const refetchAll = () => {
    dashboard.refetch();
    topProducts.refetch();
    lowStock.refetch();
    unread.refetch();
  };

  const stats = dashboard.data;

  return (
    <Screen
      scroll
      refreshControl={
        <RefreshControl refreshing={dashboard.isRefetching} onRefresh={refetchAll} tintColor={colors.primary} />
      }
    >
      <Header
        title={`Halo, ${displayName(profile?.full_name, 'Owner')}`}
        subtitle="Ringkasan operasional toko"
        right={
          <View>
            <Ionicons
              name="notifications-outline"
              size={24}
              color={colors.text}
              onPress={() => router.push('/notifications')}
            />
            {unread.data && unread.data > 0 ? <View style={styles.dot} /> : null}
          </View>
        }
      />

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={refetchAll} />
      ) : (
        <>
          <View style={styles.statRow}>
            <StatCard
              label="Omzet Hari Ini"
              value={formatCurrency(stats?.today_revenue ?? 0)}
              icon="cash-outline"
              tone={colors.primary}
            />
            <StatCard
              label="Transaksi Hari Ini"
              value={formatNumber(stats?.today_transactions ?? 0)}
              icon="receipt-outline"
              tone={colors.info}
            />
          </View>
          <View style={styles.statRow}>
            <StatCard
              label="Estimasi Laba Kotor"
              value={formatCurrency(stats?.gross_profit_today ?? 0)}
              icon="trending-up-outline"
              tone={colors.success}
              hint="Estimasi hari ini"
            />
            <StatCard
              label="Omzet Bulan Ini"
              value={formatCurrency(stats?.month_revenue ?? 0)}
              icon="calendar-outline"
              tone={colors.accent}
            />
          </View>

          <Card style={styles.alertCard} onPress={() => router.push('/owner/products')}>
            <View style={styles.alertRow}>
              <Ionicons name="warning-outline" size={20} color={colors.warning} />
              <Text variant="label" style={styles.alertText}>
                {stats?.low_stock_count ?? 0} produk mencapai stok minimum
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </Card>

          <View style={styles.sectionHeader}>
            <Text variant="h3">Produk Terlaris (7 hari)</Text>
            <Button title="Laporan" variant="ghost" size="sm" onPress={() => router.push('/owner/reports')} />
          </View>
          <Card padded={false} style={styles.listCard}>
            {topProducts.data && topProducts.data.length > 0 ? (
              topProducts.data.map((p, idx) => (
                <View key={p.product_id}>
                  {idx > 0 ? <View style={styles.sep} /> : null}
                  <ListItem
                    title={`${idx + 1}. ${p.name}`}
                    subtitle={`${formatNumber(p.total_qty)} ${p.unit} terjual`}
                    trailing={<Text variant="label" color={colors.primaryDark}>{formatCurrency(p.total_sales)}</Text>}
                  />
                </View>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState icon="stats-chart-outline" title="Belum ada penjualan" message="Data terlaris muncul setelah ada transaksi." />
              </View>
            )}
          </Card>

          <View style={styles.sectionHeader}>
            <Text variant="h3">Stok Kritis</Text>
            <Badge label={`${lowStock.data?.length ?? 0} produk`} tone="warning" />
          </View>
          <Card padded={false} style={styles.listCard}>
            {lowStock.data && lowStock.data.length > 0 ? (
              lowStock.data.slice(0, 6).map((p, idx) => (
                <View key={p.id}>
                  {idx > 0 ? <View style={styles.sep} /> : null}
                  <ListItem
                    title={p.name}
                    subtitle={`${p.stock_quantity} ${p.unit} • min ${p.min_stock}`}
                    trailing={<Badge label="Kritis" tone="danger" />}
                    onPress={() => router.push(`/product/${p.id}`)}
                  />
                </View>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState icon="checkmark-circle-outline" title="Stok aman" message="Tidak ada produk di bawah batas minimum." />
              </View>
            )}
          </Card>

          <View style={styles.quickRow}>
            <Button
              title="Produk Baru"
              icon="add"
              variant="outline"
              style={styles.quickBtn}
              onPress={() => router.push('/product/new')}
            />
            <Button
              title="Pembelian"
              icon="cart-outline"
              variant="outline"
              style={styles.quickBtn}
              onPress={() => router.push('/purchases')}
            />
          </View>
          <View style={styles.bottomSpace} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  alertCard: { backgroundColor: colors.warningLight, borderColor: colors.warning, marginBottom: spacing.lg },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  alertText: { flex: 1, color: '#B45309' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  listCard: { marginBottom: spacing.lg, overflow: 'hidden' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: spacing.lg },
  emptyWrap: { paddingVertical: spacing.lg },
  quickRow: { flexDirection: 'row', gap: spacing.md },
  quickBtn: { flex: 1 },
  bottomSpace: { height: spacing['3xl'] },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
});
