import { supabase } from '@/lib/supabase';
import type { Category, Product, ProductWithCategory } from '@/types';
import { checkError } from './_helpers';

export interface ProductListParams {
  search?: string;
  categoryId?: string;
  onlyLowStock?: boolean;
}

export interface ProductInput {
  name: string;
  barcode?: string | null;
  category_id?: string | null;
  brand?: string | null;
  specification?: string | null;
  unit: string;
  cost_price: number;
  sale_price: number;
  min_stock: number;
  stock_quantity?: number;
}

// Optimasi Tahap 5: kolom eksplisit menggantikan select('*') agar payload
// tidak membawa kolom yang tidak dipakai UI.
const PRODUCT_COLUMNS =
  'id, name, barcode, category_id, brand, specification, unit, cost_price, sale_price, min_stock, stock_quantity, is_active, created_by, created_at, updated_at, category:categories(id, name)';

export const productService = {
  async listProducts(params: ProductListParams = {}): Promise<ProductWithCategory[]> {
    let q = supabase.from('products').select(PRODUCT_COLUMNS).order('name');

    if (params.search && params.search.trim().length > 0) {
      // Tahap 4 (BUG-T4-01): karakter koma/kurung merusak sintaks filter .or()
      // PostgREST ("failed to parse logic tree"). Ganti dengan spasi.
      const s = params.search.trim().replace(/[,()]/g, ' ').replace(/\s+/g, ' ').trim();
      q = q.or(
        `name.ilike.%${s}%,brand.ilike.%${s}%,specification.ilike.%${s}%,barcode.ilike.%${s}%`
      );
    }
    if (params.categoryId) q = q.eq('category_id', params.categoryId);

    const { data, error } = await q;
    checkError(error);
    const products = (data ?? []) as unknown as ProductWithCategory[];
    if (params.onlyLowStock) {
      return products.filter((p) => p.stock_quantity <= p.min_stock);
    }
    return products;
  },

  async getProduct(id: string): Promise<ProductWithCategory | null> {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_COLUMNS)
      .eq('id', id)
      .maybeSingle();
    checkError(error);
    return (data as unknown as ProductWithCategory | null) ?? null;
  },

  async findByBarcode(barcode: string): Promise<ProductWithCategory | null> {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_COLUMNS)
      .eq('barcode', barcode)
      .maybeSingle();
    checkError(error);
    return (data as unknown as ProductWithCategory | null) ?? null;
  },

  async createProduct(input: ProductInput): Promise<Product> {
    const { data, error } = await supabase.from('products').insert(input).select().single();
    checkError(error);
    return data as unknown as Product;
  },

  async updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
    const { data, error } = await supabase.from('products').update(input).eq('id', id).select().single();
    checkError(error);
    return data as unknown as Product;
  },

  async setProductActive(id: string, isActive: boolean): Promise<void> {
    const { error } = await supabase.from('products').update({ is_active: isActive }).eq('id', id);
    checkError(error);
  },

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);
    checkError(error);
  },

  async listCategories(): Promise<Category[]> {
    const { data, error } = await supabase.from('categories').select('id, name, created_at').order('name');
    checkError(error);
    return (data ?? []) as Category[];
  },

  async createCategory(name: string): Promise<Category> {
    const { data, error } = await supabase.from('categories').insert({ name }).select().single();
    checkError(error);
    return data as unknown as Category;
  },
};
