import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ListItem,
  LoadingState,
  Screen,
  StatCard,
  Text,
} from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/features/auth/AuthContext';
import { displayName, formatCurrency, formatNumber } from '@/lib/utils';
import { notificationService } from '@/services/notificationService';
import { productService } from '@/services/productService';
import { reportService } from '@/services/reportService';

const QUICK_ACTIONS: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; route: string }[] = [
  { icon: 'download-outline', label: 'Terima Barang', route: '/warehouse/receipts' },
  { icon: 'barcode-outline', label: 'Scan Produk', route: '/scan' },
  { icon: 'clipboard-outline', label: 'Stock Opname', route: '/stock-opname' },
  { icon: 'swap-horizontal-outline', label: 'Koreksi Stok', route: '/warehouse/corrections' },
  { icon: 'time-outline', label: 'Riwayat Stok', route: '/stock-movements' },
  { icon: 'cube-outline', label: 'Daftar Stok', route: '/warehouse/stock' },
];

export default function WarehouseDashboard() {
  const { profile } = useAuth();
  const router = useRouter();

  const summary = useQuery({ queryKey: ['warehouse-summary'], queryFn: () => reportService.getCashierDashboard() });
  const lowStock = useQuery({ queryKey: ['low-stock'], queryFn: () => productService.listProducts({ onlyLowStock: true }) });
  const unread = useQuery({ queryKey: ['notifications-unread'], queryFn: () => notificationService.unreadCount() });

  const loading = summary.isLoading || lowStock.isLoading;

  const refetchAll = () => {
    summary.refetch();
    lowStock.refetch();
    unread.refetch();
  };

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={summary.isRefetching} onRefresh={refetchAll} tintColor={colors.primary} />}
    >
      {/* Banner sapaan bergaya kartu */}
      <Card style={styles.hero} elevationLevel="md">
        <View style={styles.heroRow}>
          <Avatar name={profile?.full_name} size={48} />
          <View style={styles.heroInfo}>
            <Text variant="caption" color="rgba(255,255,255,0.85)">
              Selamat datang,
            </Text>
            <Text variant="title" color={colors.white} numberOfLines={1}>
              {displayName(profile?.full_name, 'Petugas Gudang')}
            </Text>
            <Text variant="caption" color="rgba(255,255,255,0.85)">
              {profile?.role ? ROLE_LABELS[profile.role] : 'Petugas Gudang'}
            </Text>
          </View>
          <View>
            <Ionicons name="notifications-outline" size={24} color={colors.white} onPress={() => router.push('/notifications')} />
            {unread.data && unread.data > 0 ? <View style={styles.dot} /> : null}
          </View>
        </View>
      </Card>

      {loading ? (
        <LoadingState />
      ) : (
        <>
          <View style={styles.statRow}>
            <StatCard label="Stok Kritis" value={formatNumber(lowStock.data?.length ?? 0)} icon="warning-outline" tone={colors.warning} />
            <StatCard label="Penjualan Hari Ini" value={formatNumber(summary.data?.today_transactions ?? 0)} icon="receipt-outline" tone={colors.info} />
          </View>

          <Text variant="h3" style={styles.sectionTitle}>
            Menu Cepat
          </Text>
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((a) => (
              <QuickAction key={a.route} icon={a.icon} label={a.label} onPress={() => router.push(a.route)} />
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <Text variant="h3">Perlu Ditindaklanjuti</Text>
            <Badge label={`${lowStock.data?.length ?? 0} produk`} tone="warning" />
          </View>
          <Card padded={false} style={styles.listCard}>
            {lowStock.data && lowStock.data.length > 0 ? (
              lowStock.data.slice(0, 5).map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <View style={styles.sep} /> : null}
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
                <EmptyState icon="checkmark-circle-outline" title="Stok aman" message="Semua stok di atas batas minimum." />
              </View>
            )}
          </Card>

          <Card style={styles.revenue} elevationLevel="none">
            <Text variant="caption">Omzet toko hari ini</Text>
            <Text variant="h3" color={colors.primaryDark}>
              {formatCurrency(summary.data?.today_revenue ?? 0)}
            </Text>
          </Card>
          <View style={styles.bottomSpace} />
        </>
      )}
    </Screen>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}) {
  return (
    <Card style={styles.quick} onPress={onPress}>
      <View style={styles.quickIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <Text variant="caption" color={colors.text} weight="600" align="center" numberOfLines={2} style={styles.quickLabel}>
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primary, borderColor: colors.primary, marginTop: spacing.sm, marginBottom: spacing.lg },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroInfo: { flex: 1 },
  dot: { position: 'absolute', top: -2, right: -2, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.volt },
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  sectionTitle: { marginBottom: spacing.sm },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
    marginBottom: spacing.lg,
  },
  quick: {
    width: '31.5%',
    minHeight: 104,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  quickLabel: { lineHeight: 15 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  listCard: { marginBottom: spacing.lg, overflow: 'hidden' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: spacing.lg },
  emptyWrap: { paddingVertical: spacing.lg },
  revenue: { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight, marginBottom: spacing.lg },
  bottomSpace: { height: spacing.xl },
});
