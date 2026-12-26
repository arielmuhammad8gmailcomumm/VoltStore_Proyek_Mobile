import React from 'react';
import { StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Badge, Card, ListItem, Text, type BadgeTone } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { formatCurrency } from '@/lib/utils';
import type { ProductWithCategory } from '@/types';

export function isLowStock(p: { stock_quantity: number; min_stock: number }): boolean {
  return p.stock_quantity <= p.min_stock;
}

export function stockTone(p: { stock_quantity: number; min_stock: number }): BadgeTone {
  if (p.stock_quantity <= 0) return 'danger';
  if (isLowStock(p)) return 'warning';
  return 'success';
}

export function stockLabel(p: { stock_quantity: number; min_stock: number }): string {
  if (p.stock_quantity <= 0) return 'Habis';
  if (isLowStock(p)) return 'Stok kritis';
  return 'Tersedia';
}

export interface ProductCardProps {
  product: ProductWithCategory;
  onPress?: () => void;
  showCost?: boolean;
  trailing?: React.ReactNode;
}

function ProductCardBase({ product, onPress, showCost = false, trailing }: ProductCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <ListItem
        title={product.name}
        subtitle={[product.brand, product.specification].filter(Boolean).join(' • ') || product.category?.name || 'Tanpa kategori'}
        onPress={onPress}
        showChevron={!trailing}
        trailing={trailing}
        leading={
          <View style={styles.leading}>
            <Ionicons name="cube-outline" size={20} color={colors.primary} />
          </View>
        }
      />
      <View style={styles.footer}>
        <View style={styles.prices}>
          <Text variant="title" color={colors.primaryDark}>
            {formatCurrency(product.sale_price)}
          </Text>
          {showCost ? <Text variant="caption">Modal: {formatCurrency(product.cost_price)}</Text> : null}
        </View>
        <View style={styles.badges}>
          <Badge label={`${product.stock_quantity} ${product.unit}`} tone={stockTone(product)} />
        </View>
      </View>
    </Card>
  );
}

/**
 * Optimasi Tahap 5: kartu produk di-memo agar daftar panjang (FlatList) tidak
 * merender ulang seluruh item saat state layar berubah. Props `onPress` perlu
 * stabil (useCallback) di pemanggil agar memo efektif.
 */
export const ProductCard = React.memo(ProductCardBase);

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, paddingVertical: spacing.sm },
  leading: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.sm },
  prices: { flex: 1 },
  badges: { alignItems: 'flex-end' },
});
