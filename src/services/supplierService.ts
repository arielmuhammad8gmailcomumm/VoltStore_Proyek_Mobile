import { supabase } from '@/lib/supabase';
import type { Supplier } from '@/types';
import { checkError } from './_helpers';

export interface SupplierInput {
  name: string;
  contact_name?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export const supplierService = {
  async listSuppliers(): Promise<Supplier[]> {
    const { data, error } = await supabase
      .from('suppliers')
      .select('id, name, contact_name, phone, email, address, created_at')
      .order('name');
    checkError(error);
    return (data ?? []) as Supplier[];
  },

  async getSupplier(id: string): Promise<Supplier | null> {
    const { data, error } = await supabase
      .from('suppliers')
      .select('id, name, contact_name, phone, email, address, created_at')
      .eq('id', id)
      .maybeSingle();
    checkError(error);
    return (data as Supplier | null) ?? null;
  },

  async createSupplier(input: SupplierInput): Promise<Supplier> {
    const { data, error } = await supabase.from('suppliers').insert(input).select().single();
    checkError(error);
    return data as unknown as Supplier;
  },

  async updateSupplier(id: string, input: SupplierInput): Promise<Supplier> {
    const { data, error } = await supabase.from('suppliers').update(input).eq('id', id).select().single();
    checkError(error);
    return data as unknown as Supplier;
  },

  async deleteSupplier(id: string): Promise<void> {
    const { error } = await supabase.from('suppliers').delete().eq('id', id);
    checkError(error);
  },
};
