import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  Input,
  LoadingState,
  Modal,
  Screen,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import {
  approvalService,
  type CancellationRequestView,
  type CorrectionRequestView,
} from '@/services/approvalService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';
import type { RequestStatus } from '@/types';

type Tab = 'cancellation' | 'correction';

const statusTone: Record<RequestStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};
const statusLabel: Record<RequestStatus, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
};

export default function OwnerApprovals() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('cancellation');
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const cancellations = useQuery({
    queryKey: ['cancellation-requests'],
    queryFn: () => approvalService.listCancellationRequests(),
  });
  const corrections = useQuery({
    queryKey: ['correction-requests'],
    queryFn: () => approvalService.listCorrectionRequests(),
  });

  const current = tab === 'cancellation' ? cancellations : corrections;

  const submitReview = async (approve: boolean) => {
    if (!reviewId) return;
    setBusy(true);
    try {
      if (tab === 'cancellation') {
        await approvalService.reviewCancellation(reviewId, approve, note || undefined);
      } else {
        await approvalService.reviewStockCorrection(reviewId, approve, note || undefined);
      }
      toast(approve ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.', 'success');
      setReviewId(null);
      setNote('');
      qc.invalidateQueries({ queryKey: ['cancellation-requests'] });
      qc.invalidateQueries({ queryKey: ['correction-requests'] });
      qc.invalidateQueries({ queryKey: ['owner-dashboard'] });
      qc.invalidateQueries({ queryKey: ['low-stock'] });
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={current.isRefetching} onRefresh={() => { void current.refetch(); }} tintColor={colors.primary} />}
    >
      <Header title="Approval" subtitle="Tinjau pengajuan pembatalan & koreksi stok" />

      <SegmentedControl
        options={[
          { label: 'Pembatalan', value: 'cancellation' },
          { label: 'Koreksi Stok', value: 'correction' },
        ]}
        value={tab}
        onChange={setTab}
        style={styles.segmented}
      />

      {current.isLoading ? (
        <LoadingState />
      ) : current.error ? (
        <ErrorState message={(current.error as Error).message} onRetry={() => current.refetch()} />
      ) : (current.data?.length ?? 0) === 0 ? (
        <EmptyState icon="shield-checkmark-outline" title="Tidak ada pengajuan" message="Semua pengajuan sudah ditinjau." />
      ) : tab === 'cancellation' ? (
        (cancellations.data ?? []).map((r) => (
          <CancellationCard key={r.id} item={r} onReview={() => setReviewId(r.id)} />
        ))
      ) : (
        (corrections.data ?? []).map((r) => (
          <CorrectionCard key={r.id} item={r} onReview={() => setReviewId(r.id)} />
        ))
      )}
      <View style={styles.bottomSpace} />

      <Modal visible={reviewId != null} onClose={() => setReviewId(null)} title="Tinjau Pengajuan">
        <Text variant="bodySm" style={styles.modalText}>
          Berikan catatan keputusan (opsional), lalu pilih Setujui atau Tolak.
        </Text>
        <Input
          label="Catatan"
          placeholder="Contoh: sudah diverifikasi"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          containerStyle={styles.noteInput}
        />
        <View style={styles.modalActions}>
          <Button title="Tolak" variant="danger" onPress={() => submitReview(false)} loading={busy} style={styles.modalBtn} />
          <Button title="Setujui" onPress={() => submitReview(true)} loading={busy} style={styles.modalBtn} />
        </View>
      </Modal>
    </Screen>
  );
}

function CancellationCard({ item, onReview }: { item: CancellationRequestView; onReview: () => void }) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Text variant="title">Pembatalan Transaksi</Text>
        <Badge label={statusLabel[item.status]} tone={statusTone[item.status]} />
      </View>
      <Text variant="bodySm">
        {item.sale ? `Nilai transaksi: ${formatCurrency(item.sale.total)}` : 'Transaksi tidak tersedia'}
      </Text>
      <Text variant="bodySm">Pemohon: {item.requester?.full_name ?? '—'}</Text>
      <Text variant="bodySm">Alasan: {item.reason}</Text>
      <Text variant="caption" style={styles.time}>
        {formatDateTime(item.created_at)}
      </Text>
      {item.review_note ? <Text variant="caption">Catatan: {item.review_note}</Text> : null}
      {item.status === 'pending' ? (
        <Button title="Tinjau" size="sm" variant="outline" onPress={onReview} style={styles.reviewBtn} />
      ) : null}
    </Card>
  );
}

function CorrectionCard({ item, onReview }: { item: CorrectionRequestView; onReview: () => void }) {
  return (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Text variant="title">{item.correction_type === 'increase' ? 'Tambah Stok' : 'Kurangi Stok'}</Text>
        <Badge label={statusLabel[item.status]} tone={statusTone[item.status]} />
      </View>
      <Text variant="bodySm">Produk: {item.product?.name ?? '—'}</Text>
      <Text variant="bodySm">
        Jumlah: {item.correction_type === 'increase' ? '+' : '-'}
        {item.quantity} {item.product?.unit ?? ''}
      </Text>
      <Text variant="bodySm">Pemohon: {item.requester?.full_name ?? '—'}</Text>
      <Text variant="bodySm">Alasan: {item.reason}</Text>
      <Text variant="caption" style={styles.time}>
        {formatDateTime(item.created_at)}
      </Text>
      {item.review_note ? <Text variant="caption">Catatan: {item.review_note}</Text> : null}
      {item.status === 'pending' ? (
        <Button title="Tinjau" size="sm" variant="outline" onPress={onReview} style={styles.reviewBtn} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  segmented: { marginBottom: spacing.lg },
  card: { marginBottom: spacing.md, gap: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  time: { marginTop: spacing.xs },
  reviewBtn: { marginTop: spacing.md },
  bottomSpace: { height: spacing['3xl'] },
  modalText: { marginBottom: spacing.md },
  noteInput: { marginBottom: spacing.md },
  modalActions: { flexDirection: 'row', gap: spacing.md },
  modalBtn: { flex: 1 },
});
