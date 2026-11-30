import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button, Card, Divider, ErrorState, Header, ListItem, LoadingState, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { purchaseService } from '@/services/purchaseService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';
import type { PurchaseStatus } from '@/types';

const statusTone: Record<PurchaseStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  received: 'success',
  cancelled: 'danger',
};
const statusLabel: Record<PurchaseStatus, string> = {
  pending: 'Menunggu Diterima',
  received: 'Diterima',
  cancelled: 'Dibatalkan',
};

export default function PurchaseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const { role } = useAuth();
  const [receiving, setReceiving] = useState(false);

  const purchase = useQuery({ queryKey: ['purchase', id], queryFn: () => purchaseService.getPurchase(String(id)) });

  const doReceive = () => {
    Alert.alert('Terima Barang', 'Stok produk akan bertambah sesuai jumlah pesanan. Lanjutkan?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Terima', onPress: receive },
    ]);
  };

  const receive = async () => {
    setReceiving(true);
    try {
      await purchaseService.receivePurchase(String(id));
      toast('Barang diterima. Stok telah diperbarui.', 'success');
      qc.invalidateQueries({ queryKey: ['purchase', id] });
      qc.invalidateQueries({ queryKey: ['purchases'] });
      qc.invalidateQueries({ queryKey: ['stock-products'] });
      qc.invalidateQueries({ queryKey: ['stock-movements'] });
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setReceiving(false);
    }
  };

  if (purchase.isLoading) {
    return (
      <Screen>
        <Header title="Pembelian" showBack />
        <LoadingState />
      </Screen>
    );
  }

  if (purchase.error || !purchase.data) {
    return (
      <Screen>
        <Header title="Pembelian" showBack />
        <ErrorState message={(purchase.error as Error)?.message ?? 'Data tidak ditemukan'} onRetry={() => purchase.refetch()} />
      </Screen>
    );
  }

  const p = purchase.data;

  return (
    <Screen scroll>
      <Header title="Detail Pembelian" subtitle={p.supplier?.name ?? 'Supplier'} showBack />

      <Card style={styles.card}>
        <View style={styles.header}>
          <Text variant="h3">{p.supplier?.name ?? 'Supplier'}</Text>
          <Badge label={statusLabel[p.status]} tone={statusTone[p.status]} />
        </View>
        <Text variant="bodySm">{p.invoice_number ? `No. Invoice: ${p.invoice_number}` : 'Tanpa nomor invoice'}</Text>
        <Text variant="caption">Dibuat: {formatDateTime(p.created_at)}</Text>
        {p.received_at ? <Text variant="caption">Diterima: {formatDateTime(p.received_at)}</Text> : null}
        {p.note ? <Text variant="bodySm">Catatan: {p.note}</Text> : null}
      </Card>

      <Text variant="h3" style={styles.sectionTitle}>
        Item Pesanan
      </Text>
      <Card padded={false} style={styles.listCard}>
        {p.items.map((it, i) => (
          <View key={it.id}>
            {i > 0 ? <View style={styles.sep} /> : null}
            <ListItem
              title={it.product?.name ?? 'Produk'}
              subtitle={`${it.quantity} ${it.product?.unit ?? ''} × ${formatCurrency(it.cost_price)}`}
              trailing={<Text variant="label">{formatCurrency(it.subtotal)}</Text>}
            />
          </View>
        ))}
      </Card>

      <Card style={styles.totalCard}>
        <Text variant="label">Total</Text>
        <Text variant="h2" color={colors.primaryDark}>
          {formatCurrency(p.total)}
        </Text>
      </Card>

      {role === 'warehouse' && p.status === 'pending' ? (
        <Button title="Terima Barang" icon="download-outline" onPress={doReceive} loading={receiving} fullWidth />
      ) : null}

      <Divider />
      <Text variant="caption" align="center">
        Penerimaan barang menambah stok dan mencatat pergerakan stok secara otomatis.
      </Text>
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg, gap: 3 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  sectionTitle: { marginBottom: spacing.sm },
  listCard: { overflow: 'hidden', marginBottom: spacing.lg },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: spacing.lg },
  totalCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg, backgroundColor: colors.primaryLight, borderColor: colors.primaryLight },
  bottomSpace: { height: spacing['3xl'] },
});
