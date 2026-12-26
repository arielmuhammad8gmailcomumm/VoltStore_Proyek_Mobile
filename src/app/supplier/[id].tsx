import { Alert, Linking, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Divider, ErrorState, Header, LoadingState, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { phoneHref, smsHref } from '@/lib/utils';
import { supplierService } from '@/services/supplierService';
import { toast } from '@/stores/toast';

export default function SupplierDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const supplier = useQuery({ queryKey: ['supplier', id], queryFn: () => supplierService.getSupplier(String(id)) });

  const call = async () => {
    const href = phoneHref(supplier.data?.phone);
    if (!href) {
      toast('Nomor telepon supplier tidak tersedia.', 'error');
      return;
    }
    const supported = await Linking.canOpenURL(href);
    if (!supported) {
      toast('Aplikasi telepon tidak tersedia.', 'error');
      return;
    }
    await Linking.openURL(href);
  };

  const sms = async () => {
    const href = smsHref(supplier.data?.phone, 'Halo, kami dari VoltStore.');
    if (!href) {
      toast('Nomor telepon supplier tidak tersedia.', 'error');
      return;
    }
    await Linking.openURL(href);
  };

  const confirmDelete = () => {
    Alert.alert('Hapus Supplier', 'Supplier akan dihapus permanen. Lanjutkan?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await supplierService.deleteSupplier(String(id));
            toast('Supplier dihapus.', 'success');
            qc.invalidateQueries({ queryKey: ['suppliers'] });
            router.back();
          } catch (err) {
            toast(err instanceof Error ? err.message : 'Gagal menghapus supplier.', 'error');
          }
        },
      },
    ]);
  };

  if (supplier.isLoading) {
    return (
      <Screen>
        <Header title="Supplier" showBack />
        <LoadingState />
      </Screen>
    );
  }

  if (supplier.error || !supplier.data) {
    return (
      <Screen>
        <Header title="Supplier" showBack />
        <ErrorState message={(supplier.error as Error)?.message ?? 'Supplier tidak ditemukan'} onRetry={() => supplier.refetch()} />
      </Screen>
    );
  }

  const s = supplier.data;

  return (
    <Screen scroll>
      <Header title="Detail Supplier" showBack />
      <Card style={styles.card}>
        <Text variant="h3">{s.name}</Text>
        <Divider />
        <Row icon="person-outline" label="Kontak" value={s.contact_name ?? '—'} />
        <Row icon="call-outline" label="Telepon" value={s.phone ?? '—'} />
        <Row icon="mail-outline" label="Email" value={s.email ?? '—'} />
        <Row icon="location-outline" label="Alamat" value={s.address ?? '—'} />
      </Card>

      {s.phone ? (
        <View style={styles.actions}>
          <Button title="Telepon" icon="call-outline" variant="outline" onPress={call} style={styles.actionBtn} />
          <Button title="SMS" icon="chatbubble-outline" variant="outline" onPress={sms} style={styles.actionBtn} />
        </View>
      ) : null}

      <Button
        title="Edit Supplier"
        icon="create-outline"
        onPress={() => router.push({ pathname: '/supplier/new', params: { id: s.id } })}
        fullWidth
        style={styles.editBtn}
      />
      <Button title="Hapus Supplier" icon="trash-outline" variant="danger" onPress={confirmDelete} fullWidth />
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.textMuted} />
      <View style={styles.rowBody}>
        <Text variant="caption">{label}</Text>
        <Text variant="label" color={colors.text}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg, gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: spacing.sm },
  rowBody: { flex: 1 },
  actions: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  actionBtn: { flex: 1 },
  editBtn: { marginBottom: spacing.md },
  bottomSpace: { height: spacing['3xl'] },
});
