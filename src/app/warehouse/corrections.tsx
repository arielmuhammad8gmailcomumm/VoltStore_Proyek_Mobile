import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Badge, Button, Card, EmptyState, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatDateTime } from '@/lib/utils';
import { approvalService } from '@/services/approvalService';
import type { RequestStatus } from '@/types';

const statusTone: Record<RequestStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};
const statusLabel: Record<RequestStatus, string> = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' };

export default function WarehouseCorrections() {
  const router = useRouter();
  const requests = useQuery({ queryKey: ['my-correction-requests'], queryFn: () => approvalService.listCorrectionRequests() });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={requests.isRefetching} onRefresh={() => { void requests.refetch(); }} tintColor={colors.primary} />}
    >
      <Header
        title="Koreksi Stok"
        subtitle="Pengajuan koreksi & status approval"
        right={<Button title="Ajukan" icon="add" size="sm" onPress={() => router.push('/stock-opname')} />}
      />

      <Card style={styles.info} elevationLevel="none">
        <Text variant="caption">
          Petugas Gudang mengajukan koreksi; perubahan stok baru berlaku setelah disetujui Owner.
        </Text>
      </Card>

      {requests.isLoading ? (
        <LoadingState />
      ) : requests.error ? (
        <ErrorState message={(requests.error as Error).message} onRetry={() => requests.refetch()} />
      ) : requests.data && requests.data.length > 0 ? (
        requests.data.map((r) => (
          <Card key={r.id} style={styles.card}>
            <View style={styles.header}>
              <Text variant="title">{r.product?.name ?? 'Produk'}</Text>
              <Badge label={statusLabel[r.status]} tone={statusTone[r.status]} />
            </View>
            <Text variant="bodySm">
              Koreksi: {r.correction_type === 'increase' ? '+' : '-'}
              {r.quantity} {r.product?.unit ?? ''}
            </Text>
            <Text variant="bodySm">Alasan: {r.reason}</Text>
            <Text variant="caption">{formatDateTime(r.created_at)}</Text>
            {r.review_note ? <Text variant="caption">Catatan Owner: {r.review_note}</Text> : null}
          </Card>
        ))
      ) : (
        <EmptyState
          icon="swap-horizontal-outline"
          title="Belum ada pengajuan"
          message="Ajukan koreksi stok jika menemukan selisih persediaan."
          actionLabel="Ajukan Koreksi"
          onAction={() => router.push('/stock-opname')}
        />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  info: { backgroundColor: colors.surfaceAlt, borderStyle: 'dashed', marginBottom: spacing.lg },
  card: { marginBottom: spacing.md, gap: 3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  bottomSpace: { height: spacing['3xl'] },
});
