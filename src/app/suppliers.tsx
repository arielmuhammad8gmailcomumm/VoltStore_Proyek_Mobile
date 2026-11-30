import { RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { Avatar, Button, Card, EmptyState, ErrorState, Header, ListItem, LoadingState, Screen } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { supplierService } from '@/services/supplierService';

export default function OwnerSuppliers() {
  const router = useRouter();
  const suppliers = useQuery({ queryKey: ['suppliers'], queryFn: () => supplierService.listSuppliers() });

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={suppliers.isRefetching} onRefresh={() => { void suppliers.refetch(); }} tintColor={colors.primary} />}
    >
      <Header
        title="Supplier"
        subtitle={`${suppliers.data?.length ?? 0} supplier`}
        showBack
        right={<Button title="Tambah" icon="add" size="sm" onPress={() => router.push('/supplier/new')} />}
      />

      {suppliers.isLoading ? (
        <LoadingState />
      ) : suppliers.error ? (
        <ErrorState message={(suppliers.error as Error).message} onRetry={() => suppliers.refetch()} />
      ) : suppliers.data && suppliers.data.length > 0 ? (
        suppliers.data.map((s) => (
          <Card key={s.id} onPress={() => router.push(`/supplier/${s.id}`)} style={styles.card}>
            <ListItem
              title={s.name}
              subtitle={[s.contact_name, s.phone].filter(Boolean).join(' • ') || 'Tanpa kontak'}
              leading={<Avatar name={s.name} />}
              showChevron
            />
          </Card>
        ))
      ) : (
        <EmptyState
          icon="car-outline"
          title="Belum ada supplier"
          message="Tambahkan supplier untuk mencatat pembelian barang."
          actionLabel="Tambah Supplier"
          onAction={() => router.push('/supplier/new')}
        />
      )}
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, paddingVertical: spacing.xs },
  bottomSpace: { height: spacing['3xl'] },
});
