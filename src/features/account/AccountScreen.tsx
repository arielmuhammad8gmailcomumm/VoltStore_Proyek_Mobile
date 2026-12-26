import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, Card, Divider, ListItem, Screen, Text , Header } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/features/auth/AuthContext';

/**
 * Layar akun bersama untuk Kasir & Petugas Gudang.
 * Menyediakan akses ke profil, notifikasi, LBS, sensor, dan logout.
 */
export function AccountScreen({ subtitle }: { subtitle?: string }) {
  const { profile, role, signOut } = useAuth();
  const router = useRouter();

  const confirmLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <Screen scroll>
      <Header title="Akun" subtitle={subtitle} />

      <Card style={styles.profileCard}>
        <View style={styles.profileRow}>
          <Avatar name={profile?.full_name} size={52} />
          <View style={styles.profileInfo}>
            <Text variant="title">{profile?.full_name || 'Pengguna'}</Text>
            <Text variant="bodySm">{role ? ROLE_LABELS[role] : '—'}</Text>
            {profile?.phone ? <Text variant="caption">{profile.phone}</Text> : null}
          </View>
        </View>
      </Card>

      <Card padded={false} style={styles.menuCard}>
        <ListItem
          title="Profil Saya"
          subtitle="Ubah nama & nomor telepon"
          leading={<Ionicons name="person-outline" size={20} color={colors.primary} />}
          showChevron
          onPress={() => router.push('/profile')}
        />
        <Divider style={styles.divider} />
        <ListItem
          title="Notifikasi"
          subtitle="Stok kritis & status approval"
          leading={<Ionicons name="notifications-outline" size={20} color={colors.primary} />}
          showChevron
          onPress={() => router.push('/notifications')}
        />
        <Divider style={styles.divider} />
        <ListItem
          title="Lokasi Toko"
          subtitle="Location-Based Service (GPS)"
          leading={<Ionicons name="location-outline" size={20} color={colors.primary} />}
          showChevron
          onPress={() => router.push('/location')}
        />
        <Divider style={styles.divider} />
        <ListItem
          title="Sensor Perangkat"
          subtitle="Accelerometer & gyroscope"
          leading={<Ionicons name="speedometer-outline" size={20} color={colors.primary} />}
          showChevron
          onPress={() => router.push('/sensors')}
        />
      </Card>

      <Card padded={false} style={styles.menuCard}>
        <ListItem
          title="Keluar"
          leading={<Ionicons name="log-out-outline" size={20} color={colors.danger} />}
          onPress={confirmLogout}
        />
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
