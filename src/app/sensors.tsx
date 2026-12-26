import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Badge, Button, Card, Header, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { useAppState } from '@/hooks/use-app-state';

interface Vector3 {
  x: number;
  y: number;
  z: number;
}

const ZERO: Vector3 = { x: 0, y: 0, z: 0 };

/**
 * Modul demonstrasi sensor perangkat (Tahap 3).
 * Menampilkan data accelerometer & gyroscope secara real-time.
 * Subscription dibersihkan saat unmount dan saat aplikasi tidak aktif.
 */
export default function SensorsScreen() {
  const appState = useAppState();
  const [accel, setAccel] = useState<Vector3>(ZERO);
  const [gyro, setGyro] = useState<Vector3>(ZERO);
  const [available, setAvailable] = useState<{ accel: boolean; gyro: boolean }>({ accel: true, gyro: true });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [a, g] = await Promise.all([Accelerometer.isAvailableAsync(), Gyroscope.isAvailableAsync()]);
      if (mounted) setAvailable({ accel: a, gyro: g });
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!running || appState !== 'active') return;

    Accelerometer.setUpdateInterval(250);
    Gyroscope.setUpdateInterval(250);

    const accelSub = Accelerometer.addListener(({ x, y, z }) => setAccel({ x, y, z }));
    const gyroSub = Gyroscope.addListener(({ x, y, z }) => setGyro({ x, y, z }));

    return () => {
      accelSub.remove();
      gyroSub.remove();
    };
  }, [running, appState]);

  const magnitude = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);

  return (
    <Screen scroll>
      <Header title="Sensor Perangkat" subtitle="Accelerometer & Gyroscope" showBack />

      <Card style={styles.statusCard} elevationLevel="none">
        <View style={styles.statusRow}>
          <Badge label={available.accel ? 'Accelerometer tersedia' : 'Accelerometer tidak tersedia'} tone={available.accel ? 'success' : 'danger'} />
          <Badge label={available.gyro ? 'Gyroscope tersedia' : 'Gyroscope tidak tersedia'} tone={available.gyro ? 'success' : 'danger'} />
        </View>
        <Text variant="caption">
          {appState !== 'active'
            ? 'Sensor dijeda karena aplikasi tidak aktif.'
            : running
              ? 'Mengambil data sensor secara real-time…'
              : 'Tekan mulai untuk membaca sensor.'}
        </Text>
      </Card>

      {!running ? (
        <Button title="Mulai Membaca Sensor" icon="play-outline" onPress={() => setRunning(true)} fullWidth />
      ) : (
        <Button title="Hentikan" icon="pause-outline" variant="secondary" onPress={() => setRunning(false)} fullWidth />
      )}

      <Card style={styles.sensorCard}>
        <View style={styles.sensorHeader}>
          <Ionicons name="speedometer-outline" size={22} color={colors.primary} />
          <Text variant="title">Accelerometer</Text>
        </View>
        <SensorRow label="X" value={accel.x} />
        <SensorRow label="Y" value={accel.y} />
        <SensorRow label="Z" value={accel.z} />
        <View style={styles.magnitude}>
          <Text variant="bodySm">Magnitudo</Text>
          <Text variant="h3" color={colors.primaryDark}>
            {magnitude.toFixed(3)} g
          </Text>
        </View>
        <Bar value={magnitude} max={3} />
      </Card>

      <Card style={styles.sensorCard}>
        <View style={styles.sensorHeader}>
          <Ionicons name="sync-outline" size={22} color={colors.accent} />
          <Text variant="title">Gyroscope</Text>
        </View>
        <SensorRow label="X" value={gyro.x} suffix="rad/s" />
        <SensorRow label="Y" value={gyro.y} suffix="rad/s" />
        <SensorRow label="Z" value={gyro.z} suffix="rad/s" />
      </Card>

      <Card style={styles.note} elevationLevel="none">
        <Text variant="caption">
          Data di atas berasal dari sensor perangkat Anda secara langsung (bukan nilai statis). Gerakkan perangkat untuk
          melihat perubahan nilai.
        </Text>
      </Card>
      <View style={styles.bottomSpace} />
    </Screen>
  );
}

function SensorRow({ label, value, suffix = 'g' }: { label: string; value: number; suffix?: string }) {
  return (
    <View style={styles.sensorRow}>
      <Text variant="label" color={colors.text}>
        {label}
      </Text>
      <Text variant="label" color={colors.textSecondary}>
        {value.toFixed(3)} {suffix}
      </Text>
    </View>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${pct}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  statusCard: { backgroundColor: colors.surfaceAlt, borderStyle: 'dashed', marginBottom: spacing.lg, gap: spacing.sm },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sensorCard: { marginTop: spacing.lg },
  sensorHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  sensorRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  magnitude: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  barTrack: { height: 8, backgroundColor: colors.surfaceAlt, borderRadius: radius.full, marginTop: spacing.sm, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: colors.primary, borderRadius: radius.full },
  note: { marginTop: spacing.lg, backgroundColor: colors.surfaceAlt, borderStyle: 'dashed' },
  bottomSpace: { height: spacing['3xl'] },
});
