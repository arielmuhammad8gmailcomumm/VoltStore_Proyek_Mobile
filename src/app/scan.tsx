import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Header, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { BarcodeScanner } from '@/features/barcode/BarcodeScanner';
import { useAuth } from '@/features/auth/AuthContext';

import { productService } from '@/services/productService';
import { useCartStore } from '@/stores/cart';
import { toast } from '@/stores/toast';

/**
 * Pemindai barcode terintegrasi.
 * - Kasir: hasil scan langsung menambahkan produk ke keranjang.
 * - Owner/Gudang: hasil scan membuka detail produk.
 */
export default function ScanScreen() {
  const router = useRouter();
  const { role } = useAuth();
  const add = useCartStore((s) => s.add);

  const handleScanned = useCallback(
    async (code: string) => {
      try {
        const product = await productService.findByBarcode(code);
        if (!product) {
          toast(`Barcode ${code} tidak ditemukan.`, 'error');
          return;
        }
        if (role === 'cashier') {
          if (product.stock_quantity <= 0) {
            toast('Stok produk habis.', 'error');
            return;
          }
          add(product, 1);
          toast(`${product.name} ditambahkan ke keranjang.`, 'success');
        } else {
          toast(product.name, 'info');
          router.push(`/product/${product.id}`);
        }
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Gagal memindai barcode.', 'error');
      }
    },
    [add, role, router]
  );

  const hint =
    role === 'cashier'
      ? 'Arahkan kamera ke barcode — produk otomatis masuk keranjang.'
      : 'Arahkan kamera ke barcode untuk membuka detail produk.';

  return (
    <Screen padded={false} edges={['top']}>
      <View style={styles.header}>
        <Header title="Scan Barcode" subtitle="Kamera belakang" showBack />
      </View>
      <View style={styles.scanner}>
        <BarcodeScanner onScanned={handleScanned} hint={hint} />
      </View>
      <Card style={styles.tip} elevationLevel="none">
        <Text variant="caption">
          Gunakan barcode produk contoh dari seed data (mis. 8992755120004) untuk menguji pemindaian. Fitur ini
          memakai kamera dan kompatibel dengan Expo Go.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg },
  scanner: { flex: 1, overflow: 'hidden', marginHorizontal: spacing.lg, borderRadius: 16 },
  tip: { margin: spacing.lg, backgroundColor: colors.surfaceAlt, borderStyle: 'dashed' },
});
