import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Card, Divider, Header, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';

interface LocationInfo {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  address: string | null;
  timestamp: number;
}

/**
 * Location-Based Service: menampilkan lokasi operasional toko dari GPS.
 * Lokasi diambil hanya setelah izin diberikan (tidak diam-diam).
 */
export default function LocationScreen() {
  const [info, setInfo] = useState<LocationInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLocation = async () => {
    setLoading(true);
    setError(null);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setError('GPS/layanan lokasi perangkat tidak aktif. Aktifkan lalu coba lagi.');
        setLoading(false);
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Izin lokasi ditolak. Berikan izin untuk menampilkan lokasi toko.');
        setLoading(false);
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      let address: string | null = null;
      try {
        const geo = await Location.reverseGeocodeAsync({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        if (geo.length > 0) {
          const g = geo[0];
          address = [g.street, g.city, g.region, g.postalCode].filter(Boolean).join(', ');
        }
      } catch {
        address = null;
      }
      setInfo({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? null,
        address,
        timestamp: position.timestamp,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil lokasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <Header title="Lokasi Toko" subtitle="Location-Based Service (GPS)" showBack />

      <Card style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="location" size={28} color={colors.primary} />
        </View>
        <Text variant="h3">Lokasi Operasional</Text>
        <Text variant="bodySm" align="center">
          Gunakan untuk mencatat titik lokasi aktivitas operasional toko (mis. penerimaan barang).
        </Text>
        <Button
          title={info ? 'Perbarui Lokasi' : 'Ambil Lokasi Sekarang'}
          icon="navigate-outline"
          onPress={getLocation}
          loading={loading}
          style={styles.heroBtn}
        />
      </Card>

      {error ? (
        <Card style={styles.error} elevationLevel="none">
          <Text variant="bodySm" color={colors.danger}>
            {error}
          </Text>
        </Card>
      ) : null}

      {info ? (
        <Card>
          <Row label="Latitude" value={info.latitude.toFixed(6)} />
          <Divider />
          <Row label="Longitude" value={info.longitude.toFixed(6)} />
          <Divider />
          <Row label="Akurasi" value={info.accuracy != null ? `±${Math.round(info.accuracy)} meter` : '—'} />
          <Divider />
          <Row label="Perkiraan Alamat" value={info.address || 'Tidak tersedia'} />
          <Divider />
          <Row label="Waktu" value={new Date(info.timestamp).toLocaleString('id-ID')} />
        </Card>
      ) : null}

      <Card style={styles.note} elevationLevel="none">
        <Text variant="caption">
          Lokasi hanya diambil saat Anda menekan tombol di atas. VoltStore tidak mengambil lokasi di latar belakang.
        </Text>
      </Card>
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text variant="bodySm">{label}</Text>
      <Text variant="label" color={colors.text} style={styles.rowValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginBottom: spacing.lg, gap: spacing.sm },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  heroBtn: { marginTop: spacing.md, alignSelf: 'stretch' },
  error: { backgroundColor: colors.dangerLight, borderColor: colors.danger, marginBottom: spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
  rowValue: { flex: 1, textAlign: 'right' },
  note: { marginTop: spacing.lg, backgroundColor: colors.surfaceAlt, borderStyle: 'dashed' },
  bottomSpace: { height: spacing['3xl'] },
});
