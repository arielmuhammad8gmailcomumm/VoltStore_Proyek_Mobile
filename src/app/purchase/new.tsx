import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, EmptyState, Header, Input, LoadingState, Screen, SearchBar, Select, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useDebounced } from '@/hooks/use-debounced';
import { formatCurrency } from '@/lib/utils';
import { productService } from '@/services/productService';
import { purchaseService, type PurchaseLineInput } from '@/services/purchaseService';
import { supplierService } from '@/services/supplierService';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';
import type { ProductWithCategory } from '@/types';

interface Line extends PurchaseLineInput {
  name: string;
  unit: string;
}

export default function PurchaseForm() {
  const router = useRouter();
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [invoice, setInvoice] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const debounced = useDebounced(search);

  const suppliers = useQuery({ queryKey: ['suppliers'], queryFn: () => supplierService.listSuppliers() });
  const products = useQuery({
    queryKey: ['purchase-products', debounced],
    queryFn: () => productService.listProducts({ search: debounced }),
    enabled: pickerOpen,
  });

  const supplierOptions = useMemo(() => (suppliers.data ?? []).map((s) => ({ label: s.name, value: s.id })), [suppliers.data]);

  const total = lines.reduce((s, l) => s + l.cost_price * l.quantity, 0);

  const addLine = (p: ProductWithCategory) => {
    setLines((prev) => {
      if (prev.some((l) => l.product_id === p.id)) return prev;
      return [...prev, { product_id: p.id, name: p.name, unit: p.unit, quantity: 1, cost_price: Number(p.cost_price) }];
    });
    setPickerOpen(false);
    setSearch('');
  };

  const updateLine = (productId: string, patch: Partial<Line>) => {
    setLines((prev) => prev.map((l) => (l.product_id === productId ? { ...l, ...patch } : l)));
  };

  const submit = async () => {
    if (!supplierId) {
      toast('Pilih supplier terlebih dahulu.', 'error');
      return;
    }
    if (lines.length === 0) {
      toast('Tambahkan minimal satu produk.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const id = await purchaseService.createPurchase({
        supplier_id: supplierId,
        invoice_number: invoice.trim() || null,
        note: note.trim() || null,
        items: lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity, cost_price: l.cost_price })),
      });
      toast('Pembelian dibuat. Menunggu penerimaan barang.', 'success');
      router.replace(`/purchase/${id}`);
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Pembelian Baru" subtitle="Pesanan barang ke supplier" showBack />

      <Select
        label="Supplier"
        value={supplierId}
        options={supplierOptions}
        onChange={setSupplierId}
        placeholder="Pilih supplier"
        modalTitle="Pilih Supplier"
      />
      <Input label="Nomor Invoice (opsional)" value={invoice} onChangeText={setInvoice} placeholder="INV-2026-001" />

      <View style={styles.linesHeader}>
        <Text variant="label" color={colors.text}>
          Item Barang
        </Text>
        <Button title="Tambah Item" icon="add" size="sm" variant="outline" onPress={() => setPickerOpen(true)} />
      </View>

      {lines.length === 0 ? (
        <Card style={styles.empty} elevationLevel="none">
          <Text variant="bodySm" align="center">
            Belum ada item. Tambahkan produk yang akan dibeli.
          </Text>
        </Card>
      ) : (
        lines.map((l) => (
          <Card key={l.product_id} style={styles.lineCard}>
            <View style={styles.lineHeader}>
              <Text variant="label" color={colors.text} style={styles.lineName} numberOfLines={1}>
                {l.name}
              </Text>
              <Pressable
                onPress={() => setLines((prev) => prev.filter((x) => x.product_id !== l.product_id))}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Hapus ${l.name}`}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </Pressable>
            </View>
            <View style={styles.lineInputs}>
              <View style={styles.lineInput}>
                <Input
                  label="Jumlah"
                  keyboardType="number-pad"
                  value={String(l.quantity)}
                  onChangeText={(t) => updateLine(l.product_id, { quantity: Math.max(1, Number(t.replace(/[^\d]/g, '')) || 1) })}
                  containerStyle={styles.mb0}
                />
              </View>
              <View style={styles.lineInput}>
                <Input
                  label="Harga Modal"
                  keyboardType="number-pad"
                  value={String(l.cost_price)}
                  onChangeText={(t) => updateLine(l.product_id, { cost_price: Number(t.replace(/[^\d]/g, '')) || 0 })}
                  containerStyle={styles.mb0}
                />
              </View>
            </View>
            <Text variant="caption" style={styles.lineSubtotal}>
              Subtotal: {formatCurrency(l.cost_price * l.quantity)}
            </Text>
          </Card>
        ))
      )}

      <Input label="Catatan (opsional)" value={note} onChangeText={setNote} placeholder="Catatan pembelian" multiline numberOfLines={2} />

      <Card style={styles.totalCard}>
        <Text variant="label">Total Pembelian</Text>
        <Text variant="h2" color={colors.primaryDark}>
          {formatCurrency(total)}
        </Text>
      </Card>

      <Button title="Simpan Pembelian" icon="checkmark-circle-outline" onPress={submit} loading={submitting} fullWidth />
      <View style={styles.bottomSpace} />

      {pickerOpen ? (
        <View style={styles.pickerOverlay}>
          <Card style={styles.picker}>
            <View style={styles.pickerHeader}>
              <Text variant="title">Pilih Produk</Text>
              <Pressable
                onPress={() => setPickerOpen(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Tutup"
              >
                <Ionicons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Cari produk…" />
            <View style={styles.pickerList}>
              {products.isLoading ? (
                <LoadingState />
              ) : (products.data?.length ?? 0) === 0 ? (
                <EmptyState icon="search-outline" title="Produk tidak ditemukan" />
              ) : (
                (products.data ?? []).map((p) => (
                  <Pressable
                    key={p.id}
                    style={styles.pickRow}
                    onPress={() => addLine(p)}
                    accessibilityRole="button"
                    accessibilityLabel={`Tambah ${p.name}`}
                  >
                    <View style={styles.pickInfo}>
                      <Text variant="label" color={colors.text}>
                        {p.name}
                      </Text>
                      <Text variant="caption">
                        Modal {formatCurrency(p.cost_price)} • stok {p.stock_quantity} {p.unit}
                      </Text>
                    </View>
                    <Ionicons name="add-circle" size={22} color={colors.primary} />
                  </Pressable>
                ))
              )}
            </View>
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  linesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm, marginBottom: spacing.md },
  empty: { backgroundColor: colors.surfaceAlt, borderStyle: 'dashed', marginBottom: spacing.md },
  lineCard: { marginBottom: spacing.md },
  lineHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  lineName: { flex: 1 },
  lineInputs: { flexDirection: 'row', gap: spacing.md },
  lineInput: { flex: 1 },
  mb0: { marginBottom: 0 },
  lineSubtotal: { marginTop: spacing.sm },
  totalCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: spacing.lg, backgroundColor: colors.primaryLight, borderColor: colors.primaryLight },
  pickerOverlay: { marginTop: spacing.lg },
  picker: { maxHeight: 460 },
  pickerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  pickerList: { marginTop: spacing.md },
  pickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  pickInfo: { flex: 1 },
  bottomSpace: { height: spacing['3xl'] },
});
