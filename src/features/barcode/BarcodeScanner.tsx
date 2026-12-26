import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';

export interface BarcodeScannerProps {
  onScanned: (data: string) => void;
  active?: boolean;
  hint?: string;
}

/**
 * Pemindai barcode berbasis kamera (kompatibel Expo Go).
 * Mengunci hasil scan pertama agar tidak memicu berulang.
 */
export function BarcodeScanner({ onScanned, active = true, hint }: BarcodeScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const locked = useRef(false);

  const handleScan = useCallback(
    (result: BarcodeScanningResult) => {
      if (!active || locked.current) return;
      const value = result.data?.trim();
      if (!value) return;
      locked.current = true;
      onScanned(value);
      // buka kunci setelah jeda agar kamera bisa dipakai lagi
      setTimeout(() => {
        locked.current = false;
      }, 1500);
    },
    [active, onScanned]
  );

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text variant="bodySm">Menyiapkan kamera…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Ionicons name="camera-outline" size={44} color={colors.textMuted} />
        <Text variant="title" align="center" style={styles.permTitle}>
          Izin Kamera Diperlukan
        </Text>
        <Text variant="bodySm" align="center" style={styles.permText}>
          VoltStore memerlukan akses kamera untuk memindai barcode produk.
        </Text>
        <Button
          title={permission.canAskAgain ? 'Izinkan Kamera' : 'Buka Pengaturan'}
          onPress={requestPermission}
          icon="camera"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'codabar', 'itf14', 'qr'],
        }}
        onBarcodeScanned={active ? handleScan : undefined}
      />
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.frame} />
        {hint ? (
          <Text variant="bodySm" color={colors.white} align="center" style={styles.hint}>
            {hint}
          </Text>
        ) : null}
        <Button
          title={torch ? 'Matikan Senter' : 'Nyalakan Senter'}
          variant="secondary"
          icon={torch ? 'flash-off-outline' : 'flash-outline'}
          onPress={() => setTorch((t) => !t)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.black },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing['2xl'], gap: spacing.md },
  permTitle: { marginTop: spacing.sm },
  permText: { marginBottom: spacing.md },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
    gap: spacing.xl,
  },
  frame: {
    width: '80%',
    aspectRatio: 1.4,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.volt,
  },
  hint: { backgroundColor: colors.overlay, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
});
