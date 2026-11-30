import { supabase } from '@/lib/supabase';
import type { Product, StockMovement } from '@/types';
import { callRpc, checkError } from './_helpers';

export interface StockMovementWithProduct extends StockMovement {
  product: Pick<Product, 'id' | 'name' | 'unit'> | null;
}

export const inventoryService = {
  async listStockMovements(productId?: string): Promise<StockMovementWithProduct[]> {
    let q = supabase
      .from('stock_movements')
      .select('*, product:products(id, name, unit)')
      .order('created_at', { ascending: false })
      .limit(200);

    if (productId) q = q.eq('product_id', productId);

    const { data, error } = await q;
    checkError(error);
    return (data ?? []) as unknown as StockMovementWithProduct[];
  },

  /** Stock opname oleh owner: atur jumlah aktual, selisih dicatat otomatis. */
  async adjustStock(productId: string, actualQuantity: number, note?: string): Promise<void> {
    await callRpc('adjust_stock', {
      p_product_id: productId,
      p_actual_quantity: actualQuantity,
      p_note: note ?? null,
    });
  },
};
