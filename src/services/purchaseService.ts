import { supabase } from '@/lib/supabase';
import type { Purchase, PurchaseItemWithProduct, Supplier } from '@/types';
import { callRpc, checkError } from './_helpers';

export interface PurchaseLineInput {
  product_id: string;
  quantity: number;
  cost_price: number;
}

export interface CreatePurchaseInput {
  supplier_id: string;
  invoice_number?: string | null;
  note?: string | null;
  items: PurchaseLineInput[];
}

export interface PurchaseWithSupplier extends Purchase {
  supplier: Pick<Supplier, 'id' | 'name'> | null;
}

export interface PurchaseDetail extends PurchaseWithSupplier {
  items: PurchaseItemWithProduct[];
}

export const purchaseService = {
  /** Owner membuat pembelian; total dihitung di sisi klien dari cost_price input. */
  async createPurchase(input: CreatePurchaseInput): Promise<string> {
    const { data: purchase, error } = await supabase
      .from('purchases')
      .insert({
        supplier_id: input.supplier_id,
        invoice_number: input.invoice_number ?? null,
        note: input.note ?? null,
        status: 'pending',
        total: 0,
      })
      .select()
      .single();
    checkError(error);
    const purchaseId = (purchase as unknown as Purchase).id;

    let total = 0;
    const rows = input.items.map((it) => {
      const subtotal = it.cost_price * it.quantity;
      total += subtotal;
      return {
        purchase_id: purchaseId,
        product_id: it.product_id,
        quantity: it.quantity,
        cost_price: it.cost_price,
        subtotal,
      };
    });

    const { error: itemsError } = await supabase.from('purchase_items').insert(rows);
    checkError(itemsError);

    const { error: totalError } = await supabase.from('purchases').update({ total }).eq('id', purchaseId);
    checkError(totalError);

    return purchaseId;
  },

  async listPurchases(): Promise<PurchaseWithSupplier[]> {
    const { data, error } = await supabase
      .from('purchases')
      .select('*, supplier:suppliers(id, name)')
      .order('created_at', { ascending: false });
    checkError(error);
    return (data ?? []) as unknown as PurchaseWithSupplier[];
  },

  async getPurchase(id: string): Promise<PurchaseDetail | null> {
    const { data, error } = await supabase
      .from('purchases')
      .select('*, supplier:suppliers(id, name)')
      .eq('id', id)
      .maybeSingle();
    checkError(error);
    if (!data) return null;

    const { data: items, error: itemsError } = await supabase
      .from('purchase_items')
      .select('*, product:products(id, name, unit)')
      .eq('purchase_id', id);
    checkError(itemsError);

    return {
      ...(data as unknown as PurchaseWithSupplier),
      items: (items ?? []) as unknown as PurchaseItemWithProduct[],
    };
  },

  /** Petugas gudang menerima barang; stok bertambah di database (function). */
  async receivePurchase(purchaseId: string): Promise<void> {
    await callRpc('receive_purchase', { p_purchase_id: purchaseId });
  },
};
