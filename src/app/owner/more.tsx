import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, Card, Divider, Header, ListItem, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/features/auth/AuthContext';

const MENU = [
  { icon: 'receipt-outline', title: 'Riwayat Penjualan', subtitle: 'Semua transaksi kasir', route: '/sales' },
  { icon: 'car-outline', title: 'Supplier', subtitle: 'Kelola data supplier', route: '/suppliers' },
  { icon: 'cart-outline', title: 'Pembelian', subtitle: 'Pesanan & penerimaan barang', route: '/purchases' },
  { icon: 'people-outline', title: 'Karyawan', subtitle: 'Kelola akun & hak akses', route: '/employees' },
  { icon: 'document-text-outline', title: 'Audit Log', subtitle: 'Riwayat aktivitas penting', route: '/audit' },
] as const;

const SECONDARY = [
  { icon: 'person-outline', title: 'Profil Saya', route: '/profile' },
  { icon: 'notifications-outline', title: 'Notifikasi', route: '/notifications' },
  { icon: 'location-outline', title: 'Lokasi Toko', route: '/location' },
  { icon: 'speedometer-outline', title: 'Sensor Perangkat', route: '/sensors' },
] as const;

export default function OwnerMore() {
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const confirmLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <Screen scroll>
      <Header title="Lainnya" subtitle="Menu operasional & pengaturan" />

      <Card style={styles.profileCard} onPress={() => router.push('/profile')}>
        <View style={styles.profileRow}>
          <Avatar name={profile?.full_name} size={52} />
          <View style={styles.profileInfo}>
            <Text variant="title">{profile?.full_name || 'Pengguna'}</Text>
            <Text variant="bodySm">{profile?.role ? ROLE_LABELS[profile.role] : '—'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </View>
      </Card>

      <Card padded={false} style={styles.menuCard}>
        {MENU.map((m, i) => (
          <View key={m.route}>
            {i > 0 ? <Divider style={styles.divider} /> : null}
            <ListItem
              title={m.title}
              subtitle={m.subtitle}
              leading={<Ionicons name={m.icon} size={20} color={colors.primary} />}
              showChevron
              onPress={() => router.push(m.route)}
            />
          </View>
        ))}
      </Card>

      <Card padded={false} style={styles.menuCard}>
        {SECONDARY.map((m, i) => (
          <View key={m.route}>
            {i > 0 ? <Divider style={styles.divider} /> : null}
            <ListItem
              title={m.title}
              leading={<Ionicons name={m.icon} size={20} color={colors.primary} />}
              showChevron
              onPress={() => router.push(m.route)}
            />
          </View>
        ))}
      </Card>

      <Card padded={false} style={styles.menuCard}>
        <ListItem title="Keluar" leading={<Ionicons name="log-out-outline" size={20} color={colors.danger} />} onPress={confirmLogout} />
      </Card>

      <Text variant="caption" align="center" style={styles.version}>
        VoltStore v1.0.0 • Supabase
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: { marginBottom: spacing.lg },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  profileInfo: { flex: 1 },
  menuCard: { marginBottom: spacing.lg, overflow: 'hidden' },
  divider: { marginVertical: 0, marginLeft: spacing.lg },
  version: { marginTop: spacing.lg, marginBottom: spacing.xl },
});
