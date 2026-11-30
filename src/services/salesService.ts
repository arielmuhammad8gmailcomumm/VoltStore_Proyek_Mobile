import { supabase } from '@/lib/supabase';
import type { PaymentMethod, Sale, SaleItemWithProduct } from '@/types';
import { callRpc, checkError } from './_helpers';

export interface CartLine {
  product_id: string;
  quantity: number;
}

export interface CompleteSaleInput {
  items: CartLine[];
  payment_method: PaymentMethod;
  customer_name?: string | null;
  discount?: number | null;
}

export interface SaleWithItems extends Sale {
  items: SaleItemWithProduct[];
}

export const salesService = {
  /** Transaksi kasir: harga & stok divalidasi di database (function). */
  async completeSale(input: CompleteSaleInput): Promise<string> {
    const id = await callRpc('complete_sale', {
      p_items: input.items,
      p_payment_method: input.payment_method,
      p_customer_name: input.customer_name ?? null,
      p_discount: input.discount ?? 0,
    });
    return String(id);
  },

  async listSales(limit = 100): Promise<Sale[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    checkError(error);
    return (data ?? []) as Sale[];
  },

  async getSale(id: string): Promise<SaleWithItems | null> {
    const { data, error } = await supabase.from('sales').select('*').eq('id', id).maybeSingle();
    checkError(error);
    if (!data) return null;

    const sale = data as unknown as Sale;
    const items = await this.listSaleItems(id);
    return { ...sale, items };
  },

  async listSaleItems(saleId: string): Promise<SaleItemWithProduct[]> {
    const { data, error } = await supabase
      .from('sale_items')
      .select('*, product:products(id, name, unit)')
      .eq('sale_id', saleId);
    checkError(error);
    return (data ?? []) as unknown as SaleItemWithProduct[];
  },

  async requestCancellation(saleId: string, reason: string): Promise<string> {
    const id = await callRpc('request_cancellation', { p_sale_id: saleId, p_reason: reason });
    return String(id);
  },
};
