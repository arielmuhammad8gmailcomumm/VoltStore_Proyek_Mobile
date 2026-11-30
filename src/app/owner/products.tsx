import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { Button, EmptyState, ErrorState, Header, LoadingState, Screen, SearchBar, SegmentedControl, Select } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { ProductCard } from '@/features/products/common';
import { useDebounced } from '@/hooks/use-debounced';
import { productService } from '@/services/productService';

type StockFilter = 'all' | 'low';

export default function OwnerProducts() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StockFilter>('all');
  const debouncedSearch = useDebounced(search);

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => productService.listCategories() });

  const products = useQuery({
    queryKey: ['products', debouncedSearch, categoryId, filter],
    queryFn: () =>
      productService.listProducts({
        search: debouncedSearch,
        categoryId: categoryId ?? undefined,
        onlyLowStock: filter === 'low',
      }),
  });

  const categoryOptions = useMemo(
    () => [{ label: 'Semua Kategori', value: 'all' }, ...(categories.data ?? []).map((c) => ({ label: c.name, value: c.id }))],
    [categories.data]
  );

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={products.isRefetching} onRefresh={() => { void products.refetch(); }} tintColor={colors.primary} />}
    >
      <Header
        title="Produk"
        subtitle={`${products.data?.length ?? 0} produk`}
        right={
          <Button title="Tambah" icon="add" size="sm" onPress={() => router.push('/product/new')} />
        }
      />

      <SearchBar value={search} onChangeText={setSearch} placeholder="Nama, merek, spesifikasi, barcode…" />
      <View style={styles.filters}>
        <Select
          value={categoryId ?? 'all'}
          onChange={(v) => setCategoryId(v === 'all' ? null : v)}
          options={categoryOptions}
          containerStyle={styles.selectContainer}
          modalTitle="Pilih Kategori"
        />
      </View>
      <SegmentedControl
        options={[
          { label: 'Semua Produk', value: 'all' },
          { label: 'Stok Kritis', value: 'low' },
        ]}
        value={filter}
        onChange={setFilter}
        style={styles.segmented}
      />

      {products.isLoading ? (
        <LoadingState />
      ) : products.error ? (
        <ErrorState message={(products.error as Error).message} onRetry={() => products.refetch()} />
      ) : products.data && products.data.length > 0 ? (
        <View style={styles.list}>
          {products.data.map((p) => (
            <ProductCard key={p.id} product={p} showCost onPress={() => router.push(`/product/${p.id}`)} />
          ))}
        </View>
      ) : (
        <EmptyState
          icon="pricetags-outline"
          title="Belum ada produk"
          message="Tambahkan produk pertama Anda untuk mulai mengelola inventaris."
          actionLabel="Tambah Produk"
          onAction={() => router.push('/product/new')}
        />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { marginTop: spacing.md },
  selectContainer: { marginBottom: 0 },
  segmented: { marginVertical: spacing.md },
  list: { marginTop: spacing.xs },
  bottomSpace: { height: spacing['3xl'] },
});
