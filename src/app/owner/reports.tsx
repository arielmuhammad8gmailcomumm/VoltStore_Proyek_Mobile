import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Header,
  ListItem,
  LoadingState,
  Screen,
  SegmentedControl,
  StatCard,
  Text,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import { reportService } from '@/services/reportService';

type Period = '7' | '30' | 'month';

function rangeFor(period: Period): { fromIso: string; toIso: string; days: number } {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date();
  if (period === 'month') {
    from.setDate(1);
  } else {
    from.setDate(from.getDate() - (Number(period) - 1));
  }
  from.setHours(0, 0, 0, 0);
  return { fromIso: from.toISOString(), toIso: to.toISOString(), days: period === 'month' ? 30 : Number(period) };
}

export default function OwnerReports() {
  const [period, setPeriod] = useState<Period>('7');
  const range = useMemo(() => rangeFor(period), [period]);

  const report = useQuery({
    queryKey: ['sales-report', range.fromIso, range.toIso],
    queryFn: () => reportService.getSalesReport(range.fromIso, range.toIso),
  });

  const top = useQuery({
    queryKey: ['top-products', range.days],
    queryFn: () => reportService.getTopProducts(range.days),
  });

  const totals = useMemo(() => {
    const rows = report.data ?? [];
    return {
      revenue: rows.reduce((s, r) => s + r.revenue, 0),
      transactions: rows.reduce((s, r) => s + r.transactions, 0),
      days: rows.length,
    };
  }, [report.data]);

  const loading = report.isLoading || top.isLoading;

  return (
    <Screen
      scroll
      refreshControl={
        <RefreshControl
          refreshing={report.isRefetching}
          onRefresh={() => {
            report.refetch();
            top.refetch();
          }}
          tintColor={colors.primary}
        />
      }
    >
      <Header title="Laporan" subtitle="Ringkasan penjualan & produk terlaris" />

      <SegmentedControl
        options={[
          { label: '7 Hari', value: '7' },
          { label: '30 Hari', value: '30' },
          { label: 'Bulan Ini', value: 'month' },
        ]}
        value={period}
        onChange={setPeriod}
        style={styles.segmented}
      />

      {loading ? (
        <LoadingState />
      ) : report.error ? (
        <ErrorState message={(report.error as Error).message} onRetry={() => report.refetch()} />
      ) : (
        <>
          <View style={styles.statRow}>
            <StatCard label="Total Omzet" value={formatCurrency(totals.revenue)} icon="cash-outline" tone={colors.primary} />
            <StatCard label="Total Transaksi" value={formatNumber(totals.transactions)} icon="receipt-outline" tone={colors.info} />
          </View>

          <View style={styles.sectionHeader}>
            <Text variant="h3">Penjualan Harian</Text>
            <Badge label={`${totals.days} hari`} tone="primary" />
          </View>
          <Card padded={false} style={styles.listCard}>
            {report.data && report.data.length > 0 ? (
              report.data
                .slice()
                .reverse()
                .map((row, i) => (
                  <View key={row.date}>
                    {i > 0 ? <View style={styles.sep} /> : null}
                    <ListItem
                      title={formatDate(row.date)}
                      subtitle={`${row.transactions} transaksi`}
                      trailing={<Text variant="label" color={colors.primaryDark}>{formatCurrency(row.revenue)}</Text>}
                    />
                  </View>
                ))
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState icon="calendar-outline" title="Tidak ada data" message="Belum ada penjualan pada periode ini." />
              </View>
            )}
          </Card>

          <View style={styles.sectionHeader}>
            <Text variant="h3">Produk Terlaris</Text>
          </View>
          <Card padded={false} style={styles.listCard}>
            {top.data && top.data.length > 0 ? (
              top.data.map((p, idx) => (
                <View key={p.product_id}>
                  {idx > 0 ? <View style={styles.sep} /> : null}
                  <ListItem
                    title={`${idx + 1}. ${p.name}`}
                    subtitle={`${formatNumber(p.total_qty)} ${p.unit} • ${formatCurrency(p.total_sales)}`}
                    leading={
                      <View style={styles.rank}>
                        <Text variant="label" color={colors.primaryDark} weight="700">
                          {idx + 1}
                        </Text>
                      </View>
                    }
                  />
                </View>
              ))
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState icon="stats-chart-outline" title="Belum ada penjualan" />
              </View>
            )}
          </Card>

          <Card style={styles.note} elevationLevel="none">
            <View style={styles.noteRow}>
              <Ionicons name="information-circle-outline" size={18} color={colors.info} />
              <Text variant="caption" style={styles.noteText}>
                Laporan dihitung dari data transaksi pada periode terpilih. Estimasi laba kotor tersedia di Dashboard,
                dihitung dari selisih harga jual dan harga modal (bukan laba bersih).
              </Text>
            </View>
          </Card>
          <View style={styles.bottomSpace} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segmented: { marginBottom: spacing.lg },
  statRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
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
  rank: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { backgroundColor: colors.infoLight, borderColor: colors.info, marginBottom: spacing.lg },
  noteRow: { flexDirection: 'row', gap: spacing.sm },
  noteText: { flex: 1, color: '#075985' },
  bottomSpace: { height: spacing['3xl'] },
});
