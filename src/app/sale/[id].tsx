import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Badge, Button, Card, Divider, ErrorState, Header, Input, LoadingState, Modal, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { salesService } from '@/services/salesService';
import { approvalService } from '@/services/approvalService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const PAYMENT_LABEL: Record<string, string> = { cash: 'Tunai', qris: 'QRIS', transfer: 'Transfer', debit: 'Kartu Debit' };

export default function SaleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const { role } = useAuth();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sale = useQuery({ queryKey: ['sale', id], queryFn: () => salesService.getSale(String(id)) });
  const cancellations = useQuery({
    queryKey: ['cancellation-requests'],
    queryFn: () => approvalService.listCancellationRequests(),
    enabled: role === 'cashier',
  });

  const myPending = (cancellations.data ?? []).find((r) => r.sale_id === id && r.status === 'pending');
  const myRequest = (cancellations.data ?? []).find((r) => r.sale_id === id);

  const submitCancellation = async () => {
    if (!reason.trim()) {
      toast('Alasan pembatalan wajib diisi.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await salesService.requestCancellation(String(id), reason.trim());
      toast('Pengajuan pembatalan terkirim ke Owner.', 'success');
      setCancelOpen(false);
      setReason('');
      qc.invalidateQueries({ queryKey: ['cancellation-requests'] });
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (sale.isLoading) {
    return (
      <Screen>
        <Header title="Nota" showBack />
        <LoadingState />
      </Screen>
    );
  }

  if (sale.error || !sale.data) {
    return (
      <Screen>
        <Header title="Nota" showBack />
        <ErrorState message={(sale.error as Error)?.message ?? 'Transaksi tidak ditemukan'} onRetry={() => sale.refetch()} />
      </Screen>
    );
  }

  const s = sale.data;

  return (
    <Screen scroll>
      <Header title="Nota Transaksi" subtitle={formatDateTime(s.created_at)} showBack />

      <Card style={styles.receipt}>
        <View style={styles.receiptHeader}>
          <View style={styles.logo}>
            <Ionicons name="flash" size={20} color={colors.white} />
          </View>
          <View>
            <Text variant="title">VoltStore</Text>
            <Text variant="caption">Nota digital</Text>
          </View>
          <Badge label={s.status === 'completed' ? 'Selesai' : 'Dibatalkan'} tone={s.status === 'completed' ? 'success' : 'danger'} />
        </View>
        <Divider />
        <View style={styles.metaRow}>
          <Text variant="bodySm">Pelanggan</Text>
          <Text variant="label">{s.customer_name || 'Umum'}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text variant="bodySm">Metode</Text>
          <Text variant="label">{PAYMENT_LABEL[s.payment_method] ?? s.payment_method}</Text>
        </View>
        <Divider />
        {s.items.map((it) => (
          <View key={it.id} style={styles.lineRow}>
            <View style={styles.lineInfo}>
              <Text variant="label" color={colors.text} numberOfLines={1}>
                {it.product?.name ?? 'Produk'}
              </Text>
              <Text variant="caption">
                {it.quantity} × {formatCurrency(it.unit_price)}
              </Text>
            </View>
            <Text variant="label">{formatCurrency(it.subtotal)}</Text>
          </View>
        ))}
        <Divider />
        <View style={styles.metaRow}>
          <Text variant="bodySm">Subtotal</Text>
          <Text variant="label">{formatCurrency(s.subtotal)}</Text>
        </View>
        {Number(s.discount) > 0 ? (
          <View style={styles.metaRow}>
            <Text variant="bodySm">Diskon</Text>
            <Text variant="label" color={colors.danger}>
              -{formatCurrency(s.discount)}
            </Text>
          </View>
        ) : null}
        <Divider />
        <View style={styles.totalRow}>
          <Text variant="title">Total</Text>
          <Text variant="h2" color={colors.primaryDark}>
            {formatCurrency(s.total)}
          </Text>
        </View>
      </Card>

      {role === 'cashier' && s.status === 'completed' ? (
        myPending ? (
          <Card style={styles.pending} elevationLevel="none">
            <Text variant="bodySm" color={colors.warning}>
              Pengajuan pembatalan sedang menunggu keputusan Owner.
            </Text>
          </Card>
        ) : myRequest && myRequest.status === 'rejected' ? (
          <Text variant="caption" style={styles.centered}>
            Pengajuan pembatalan sebelumnya ditolak: {myRequest.review_note || 'tanpa catatan'}
          </Text>
        ) : (
          <Button title="Ajukan Pembatalan" icon="close-circle-outline" variant="danger" onPress={() => setCancelOpen(true)} fullWidth />
        )
      ) : null}

      <View style={styles.bottomSpace} />

      <Modal visible={cancelOpen} onClose={() => setCancelOpen(false)} title="Ajukan Pembatalan">
        <Text variant="bodySm" style={styles.modalText}>
          Jelaskan alasan pembatalan. Owner akan meninjau pengajuan ini.
        </Text>
        <Input label="Alasan" value={reason} onChangeText={setReason} placeholder="Contoh: salah input produk" multiline numberOfLines={3} />
        <Button title="Kirim Pengajuan" icon="send-outline" onPress={submitCancellation} loading={submitting} fullWidth />
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  receipt: { marginBottom: spacing.lg },
  receiptHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'space-between' },
  logo: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  lineRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, gap: spacing.md },
  lineInfo: { flex: 1 },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pending: { backgroundColor: colors.warningLight, borderColor: colors.warning },
  centered: { textAlign: 'center' },
  modalText: { marginBottom: spacing.md },
  bottomSpace: { height: spacing['3xl'] },
});
