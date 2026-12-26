import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, EmptyState, ErrorState, Header, Input, LoadingState, Modal, Screen, SearchBar, Select, Text } from '@/components/ui';
import { colors, radius, spacing, touchTarget } from '@/constants/theme';
import { ProductCard } from '@/features/products/common';
import { useDebounced } from '@/hooks/use-debounced';
import { useNetworkStatus } from '@/hooks/use-network';
import { formatCurrency } from '@/lib/utils';
import { productService } from '@/services/productService';
import { salesService } from '@/services/salesService';
import { mapError } from '@/services/_helpers';
import { cartCount, cartSubtotal, useCartStore } from '@/stores/cart';
import { toast } from '@/stores/toast';
import type { PaymentMethod } from '@/types';

const PAYMENT_OPTIONS: { label: string; value: PaymentMethod }[] = [
  { label: 'Tunai', value: 'cash' },
  { label: 'QRIS', value: 'qris' },
  { label: 'Transfer', value: 'transfer' },
  { label: 'Kartu Debit', value: 'debit' },
];

export default function CashierPos() {
  const router = useRouter();
  const qc = useQueryClient();
  const { isOffline } = useNetworkStatus();

  const [search, setSearch] = useState('');
  const debounced = useDebounced(search);
  const [cartOpen, setCartOpen] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [discount, setDiscount] = useState('0');
  const [customer, setCustomer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const items = useCartStore((s) => s.items);
  const add = useCartStore((s) => s.add);
  const remove = useCartStore((s) => s.remove);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const clear = useCartStore((s) => s.clear);

  const products = useQuery({
    queryKey: ['pos-products', debounced],
    queryFn: () => productService.listProducts({ search: debounced }),
  });

  const count = cartCount(items);
  const subtotal = cartSubtotal(items);
  const discountValue = Math.max(0, Number(discount) || 0);
  const total = Math.max(subtotal - discountValue, 0);

  const addToCart = (product: Parameters<typeof add>[0]) => {
    if (product.stock_quantity <= 0) {
      toast('Stok produk habis.', 'error');
      return;
    }
    add(product, 1);
    toast(`${product.name} ditambahkan`, 'success');
  };

  const subtotalLabel = useMemo(() => formatCurrency(subtotal), [subtotal]);

  const checkout = async () => {
    if (isOffline) {
      toast('Tidak ada koneksi. Transaksi memerlukan jaringan.', 'error');
      return;
    }
    if (items.length === 0) return;
    if (discountValue > subtotal) {
      toast('Diskon melebihi subtotal.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const saleId = await salesService.completeSale({
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
        payment_method: payment,
        customer_name: customer.trim() || null,
        discount: discountValue,
      });
      clear();
      setCartOpen(false);
      setDiscount('0');
      setCustomer('');
      setPayment('cash');
      qc.invalidateQueries({ queryKey: ['pos-products'] });
      qc.invalidateQueries({ queryKey: ['cashier-dashboard'] });
      qc.invalidateQueries({ queryKey: ['cashier-sales'] });
      toast('Transaksi berhasil disimpan.', 'success');
      router.push(`/sale/${saleId}`);
    } catch (err) {
      toast(mapError(err).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <Header
          title="Kasir"
          subtitle="Cari produk lalu tambahkan ke keranjang"
          right={<Button title="Scan" icon="barcode-outline" size="sm" variant="outline" onPress={() => router.push('/scan')} />}
        />
        <View style={styles.searchWrap}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Cari nama, merek, spesifikasi…"
            rightIcon="barcode-outline"
            onRightIconPress={() => router.push('/scan')}
          />
        </View>
        {isOffline ? (
          <Card style={styles.offline} elevationLevel="none">
            <Text variant="caption" color={colors.danger}>
              Anda sedang offline. Transaksi tidak dapat diproses.
            </Text>
          </Card>
        ) : null}
      </View>

      {products.isLoading ? (
        <LoadingState />
      ) : products.error ? (
        <ErrorState message={(products.error as Error).message} onRetry={() => products.refetch()} />
      ) : (
        <FlatList
          data={products.data ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={products.isRefetching} onRefresh={() => { void products.refetch(); }} tintColor={colors.primary} />}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => addToCart(item)}
              trailing={
                <Pressable
                  style={styles.addBtn}
                  onPress={() => addToCart(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Tambah ${item.name}`}
                >
                  <Ionicons name="add" size={20} color={colors.white} />
                </Pressable>
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title={debounced ? 'Produk tidak ditemukan' : 'Belum ada produk'}
              message={debounced ? 'Coba kata kunci lain atau pindai barcode.' : 'Minta Owner menambahkan produk terlebih dahulu.'}
            />
          }
        />
      )}

      {count > 0 ? (
        <Pressable style={styles.cartBar} onPress={() => setCartOpen(true)} accessibilityRole="button">
          <View style={styles.cartBarLeft}>
            <View style={styles.cartBadge}>
              <Text variant="label" color={colors.white} weight="700">
                {count}
              </Text>
            </View>
            <View>
              <Text variant="caption" color={colors.white}>
                Total
              </Text>
              <Text variant="title" color={colors.white}>
                {subtotalLabel}
              </Text>
            </View>
          </View>
          <View style={styles.cartBarRight}>
            <Text variant="label" color={colors.white}>
              Lihat Keranjang
            </Text>
            <Ionicons name="chevron-up" size={18} color={colors.white} />
          </View>
        </Pressable>
      ) : null}

      <Modal visible={cartOpen} onClose={() => setCartOpen(false)} title="Keranjang" scrollable>
        {items.length === 0 ? (
          <Text variant="bodySm">Keranjang kosong.</Text>
        ) : (
          <>
            {items.map((line) => (
              <View key={line.product.id} style={styles.cartLine}>
                <View style={styles.cartLineInfo}>
                  <Text variant="label" color={colors.text} numberOfLines={1}>
                    {line.product.name}
                  </Text>
                  <Text variant="caption">
                    {formatCurrency(line.product.sale_price)} • stok {line.product.stock_quantity}
                  </Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => setQuantity(line.product.id, line.quantity - 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Kurangi ${line.product.name}`}
                  >
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </Pressable>
                  <Text variant="label" style={styles.qty}>
                    {line.quantity}
                  </Text>
                  <Pressable
                    style={styles.stepBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Tambah ${line.product.name}`}
                    onPress={() =>
                      line.quantity < line.product.stock_quantity
                        ? setQuantity(line.product.id, line.quantity + 1)
                        : toast('Melebihi stok tersedia.', 'error')
                    }
                  >
                    <Ionicons name="add" size={16} color={colors.text} />
                  </Pressable>
                  <Pressable
                    style={styles.removeBtn}
                    onPress={() => remove(line.product.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus ${line.product.name} dari keranjang`}
                  >
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
            ))}

            <View style={styles.summaryRow}>
              <Text variant="bodySm">Subtotal</Text>
              <Text variant="label">{formatCurrency(subtotal)}</Text>
            </View>
            <Input
              label="Diskon (Rp)"
              keyboardType="number-pad"
              value={discount}
              onChangeText={setDiscount}
              placeholder="0"
            />
            <Input label="Nama Pelanggan (opsional)" value={customer} onChangeText={setCustomer} placeholder="Umum" />
            <Select label="Metode Pembayaran" value={payment} options={PAYMENT_OPTIONS} onChange={setPayment} />
            <View style={styles.totalRow}>
              <Text variant="title">Total</Text>
              <Text variant="h3" color={colors.primaryDark}>
                {formatCurrency(total)}
              </Text>
            </View>
            <Button
              title="Konfirmasi & Bayar"
              icon="checkmark-circle-outline"
              onPress={checkout}
              loading={submitting}
              disabled={isOffline}
              fullWidth
            />
          </>
        )}
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: spacing.lg },
  searchWrap: { marginBottom: spacing.md },
  offline: { backgroundColor: colors.dangerLight, borderColor: colors.danger, marginBottom: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 130 },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget,
  },
  cartBarLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  cartBarRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  cartBadge: {
    minWidth: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.volt,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  cartLine: { marginBottom: spacing.md, gap: spacing.sm },
  cartLineInfo: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: { minWidth: 26, textAlign: 'center' },
  removeBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm, marginBottom: spacing.xs },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: spacing.md },
});
