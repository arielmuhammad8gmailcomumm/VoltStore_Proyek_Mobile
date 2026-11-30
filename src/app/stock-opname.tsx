import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, EmptyState, ErrorState, Header, Input, LoadingState, Screen, SearchBar, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useDebounced } from '@/hooks/use-debounced';
import { formatNumber } from '@/lib/utils';
import { approvalService } from '@/services/approvalService';
import { productService } from '@/services/productService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';
import type { ProductWithCategory } from '@/types';

/**
 * Stock opname oleh Petugas Gudang: memilih produk, memasukkan jumlah fisik
 * aktual, lalu MENGIRIM pengajuan koreksi (bukan mengubah stok langsung).
 */
export default function WarehouseOpname() {
  const router = useRouter();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search);
  const [selected, setSelected] = useState<ProductWithCategory | null>(null);
  const [actual, setActual] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const products = useQuery({
    queryKey: ['opname-products', debounced],
    queryFn: () => productService.listProducts({ search: debounced }),
  });

  const actualNumber = Number(actual.replace(/[^\d]/g, '')) || 0;
  const delta = selected ? actualNumber - selected.stock_quantity : 0;
  const correctionType = delta >= 0 ? 'increase' : 'decrease';

  const submit = async () => {
    if (!selected) return;
    if (delta === 0) {
      toast('Jumlah fisik sama dengan sistem, tidak ada selisih.', 'info');
      return;
    }
    if (!reason.trim()) {
      toast('Alasan koreksi wajib diisi.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await approvalService.requestStockCorrection(selected.id, correctionType, Math.abs(delta), reason.trim());
      toast('Pengajuan koreksi terkirim ke Owner.', 'success');
      qc.invalidateQueries({ queryKey: ['my-correction-requests'] });
      router.replace('/warehouse/corrections');
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!selected) {
    return (
      <Screen padded={false}>
        <View style={styles.headerWrap}>
          <Header title="Stock Opname" subtitle="Pilih produk yang diperiksa" showBack />
          <SearchBar value={search} onChangeText={setSearch} placeholder="Cari produk…" />
        </View>
        <View style={styles.list}>
          {products.isLoading ? (
            <LoadingState />
          ) : products.error ? (
            <ErrorState message={(products.error as Error).message} onRetry={() => products.refetch()} />
          ) : (products.data?.length ?? 0) === 0 ? (
            <EmptyState icon="search-outline" title="Produk tidak ditemukan" />
          ) : (
            (products.data ?? []).map((p) => (
              <Card key={p.id} style={styles.pickCard} onPress={() => setSelected(p)}>
                <View style={styles.pickRow}>
                  <View style={styles.pickInfo}>
                    <Text variant="label" color={colors.text}>
                      {p.name}
                    </Text>
                    <Text variant="caption">Stok sistem: {formatNumber(p.stock_quantity)} {p.unit}</Text>
                  </View>
                  <Text variant="label" color={colors.primary}>
                    Pilih
                  </Text>
                </View>
              </Card>
            ))
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Header title="Form Koreksi Stok" subtitle={selected.name} showBack onBack={() => setSelected(null)} />

      <Card style={styles.summary}>
        <Text variant="bodySm">Stok sistem saat ini</Text>
        <Text variant="h2">{formatNumber(selected.stock_quantity)} {selected.unit}</Text>
      </Card>

      <Input
        label={`Jumlah fisik aktual (${selected.unit})`}
        keyboardType="number-pad"
        value={actual}
        onChangeText={setActual}
        placeholder="0"
      />

      <Card style={styles.deltaCard} elevationLevel="none">
        <Text variant="bodySm">Selisih terdeteksi</Text>
        <Text variant="h3" color={delta >= 0 ? colors.success : colors.danger}>
          {delta >= 0 ? `Tambah +${Math.abs(delta)}` : `Kurangi -${Math.abs(delta)}`} {selected.unit}
        </Text>
      </Card>

      <Input label="Alasan koreksi" value={reason} onChangeText={setReason} placeholder="Contoh: selisih hasil hitung fisik" multiline numberOfLines={3} />

      <Button title="Kirim Pengajuan ke Owner" icon="send-outline" onPress={submit} loading={submitting} fullWidth />
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: spacing.lg },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  pickCard: { marginBottom: spacing.md },
  pickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickInfo: { flex: 1 },
  summary: { alignItems: 'center', marginBottom: spacing.lg, backgroundColor: colors.surfaceAlt },
  deltaCard: { marginBottom: spacing.md, backgroundColor: colors.surfaceAlt, alignItems: 'center' },
  bottomSpace: { height: spacing['3xl'] },
});
