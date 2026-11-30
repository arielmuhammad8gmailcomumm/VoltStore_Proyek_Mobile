import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, EmptyState, ErrorState, Header, LoadingState, Screen, SearchBar, SegmentedControl, Select } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { ProductCard } from '@/features/products/common';
import { useDebounced } from '@/hooks/use-debounced';
import { productService } from '@/services/productService';

export default function WarehouseStock() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'low'>('all');
  const debounced = useDebounced(search);

  const categories = useQuery({ queryKey: ['categories'], queryFn: () => productService.listCategories() });
  const products = useQuery({
    queryKey: ['stock-products', debounced, categoryId, filter],
    queryFn: () => productService.listProducts({ search: debounced, categoryId: categoryId ?? undefined, onlyLowStock: filter === 'low' }),
  });

  const categoryOptions = useMemo(
    () => [{ label: 'Semua Kategori', value: 'all' }, ...(categories.data ?? []).map((c) => ({ label: c.name, value: c.id }))],
    [categories.data]
  );

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <Header
          title="Stok Barang"
          subtitle={`${products.data?.length ?? 0} produk`}
          right={<Button title="Scan" icon="barcode-outline" size="sm" variant="outline" onPress={() => router.push('/scan')} />}
        />
        <SearchBar value={search} onChangeText={setSearch} placeholder="Cari produk…" />
        <View style={styles.filters}>
          <Select
            value={categoryId ?? 'all'}
            onChange={(v) => setCategoryId(v === 'all' ? null : v)}
            options={categoryOptions}
            containerStyle={styles.select}
            modalTitle="Kategori"
          />
        </View>
        <SegmentedControl
          options={[
            { label: 'Semua', value: 'all' },
            { label: 'Stok Kritis', value: 'low' },
          ]}
          value={filter}
          onChange={setFilter}
          style={styles.segmented}
        />
      </View>

      {products.isLoading ? (
        <LoadingState />
      ) : products.error ? (
        <ErrorState message={(products.error as Error).message} onRetry={() => products.refetch()} />
      ) : products.data && products.data.length > 0 ? (
        <View style={styles.list}>
          {products.data.map((p) => (
            <ProductCard key={p.id} product={p} onPress={() => router.push(`/product/${p.id}`)} />
          ))}
        </View>
      ) : (
        <EmptyState icon="cube-outline" title="Produk tidak ditemukan" />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: spacing.lg },
  filters: { marginTop: spacing.md },
  select: { marginBottom: 0 },
  segmented: { marginVertical: spacing.md },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
});
