import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, LoadingState, Screen, Text } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthContext';
import { roleHome } from '@/features/auth/nav';
import { colors, spacing } from '@/constants/theme';

export default function Index() {
  const { session, role, loading, profileLoading, signOut } = useAuth();

  // Tunggu restore sesi ATAU pemuatan profil selesai.
  if (loading || profileLoading) {
    return (
      <Screen>
        <LoadingState message="Menyiapkan aplikasi…" />
      </Screen>
    );
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  if (!role) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text variant="h3" align="center">
            Profil tidak ditemukan
          </Text>
          <Text variant="bodySm" align="center" style={styles.text}>
            Akun Anda sudah login tetapi belum memiliki profil/role. Pastikan baris pada tabel
            {' '}
            <Text variant="bodySm" weight="600">profiles</Text>
            {' '}
            untuk akun ini ada dan role-nya diisi (lihat docs/SUPABASE_SETUP.md).
          </Text>
          <Button title="Muat Ulang" onPress={() => signOut()} variant="outline" icon="refresh" style={styles.btn} />
        </View>
      </Screen>
    );
  }

  return <Redirect href={roleHome(role)} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { marginTop: spacing.sm, marginBottom: spacing.lg, color: colors.textSecondary, textAlign: 'center' },
  btn: { minWidth: 160 },
});
