import { supabase } from '@/lib/supabase';
import type { Product, TopProduct, SalesReportRow } from '@/types';
import { checkError } from './_helpers';

export interface OwnerDashboard {
  today_revenue: number;
  today_transactions: number;
  month_revenue: number;
  low_stock_count: number;
  total_products: number;
  gross_profit_today: number;
}

export interface CashierDashboard {
  today_transactions: number;
  today_revenue: number;
}

function startOfDay(d = new Date()): string {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}

function startOfMonth(d = new Date()): string {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x.toISOString();
}

/**
 * Kunci tanggal lokal YYYY-MM-DD. Tahap 4 (BUG-T4-02): sebelumnya laporan
 * mengelompokkan penjualan dengan `created_at.slice(0, 10)` (tanggal UTC),
 * sehingga transaksi dini hari WIB (00:00-06:59) masuk ke hari sebelumnya.
 */
function localDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function listCompletedSales(fromIso: string): Promise<{ id: string; total: number }[]> {
  const { data, error } = await supabase
    .from('sales')
    .select('id, total')
    .eq('status', 'completed')
    .gte('created_at', fromIso);
  checkError(error);
  return (data ?? []) as { id: string; total: number }[];
}

export const reportService = {
  async getOwnerDashboard(): Promise<OwnerDashboard> {
    const todayIso = startOfDay();
    const monthIso = startOfMonth();

    const [todaySales, monthSales, products] = await Promise.all([
      listCompletedSales(todayIso),
      listCompletedSales(monthIso),
      supabase.from('products').select('id, stock_quantity, min_stock'),
    ]);
    checkError(products.error);

    const todayRevenue = todaySales.reduce((s, x) => s + Number(x.total), 0);
    const monthRevenue = monthSales.reduce((s, x) => s + Number(x.total), 0);

    const allProducts = (products.data ?? []) as Pick<Product, 'id' | 'stock_quantity' | 'min_stock'>[];
    const lowStockCount = allProducts.filter((p) => p.stock_quantity <= p.min_stock).length;

    // Estimasi laba kotor hari ini: sum((harga jual - modal) * qty)
    let grossProfitToday = 0;
    if (todaySales.length > 0) {
      const saleIds = todaySales.map((s) => s.id);
      const { data: items, error: itemsError } = await supabase
        .from('sale_items')
        .select('quantity, unit_price, product:products(cost_price)')
        .in('sale_id', saleIds);
      checkError(itemsError);
      for (const it of items ?? []) {
        const row = it as unknown as { quantity: number; unit_price: number; product: { cost_price: number } | null };
        const cost = row.product?.cost_price ?? 0;
        grossProfitToday += (Number(row.unit_price) - Number(cost)) * Number(row.quantity);
      }
    }

    return {
      today_revenue: todayRevenue,
      today_transactions: todaySales.length,
      month_revenue: monthRevenue,
      low_stock_count: lowStockCount,
      total_products: allProducts.length,
      gross_profit_today: grossProfitToday,
    };
  },

  async getCashierDashboard(): Promise<CashierDashboard> {
    const todayIso = startOfDay();
    const sales = await listCompletedSales(todayIso);
    return {
      today_transactions: sales.length,
      today_revenue: sales.reduce((s, x) => s + Number(x.total), 0),
    };
  },

  /** Produk terlaris dalam N hari terakhir. */
  async getTopProducts(days = 7): Promise<TopProduct[]> {
    const from = new Date();
    from.setDate(from.getDate() - days);
    from.setHours(0, 0, 0, 0);

    // Catatan: tabel sale_items TIDAK memiliki kolom created_at.
    // Ambil id penjualan pada rentang tanggal, lalu ambil itemnya.
    const { data: sales, error: salesError } = await supabase
      .from('sales')
      .select('id')
      .eq('status', 'completed')
      .gte('created_at', from.toISOString());
    checkError(salesError);
    const saleIds = (sales ?? []).map((s) => (s as { id: string }).id);
    if (saleIds.length === 0) return [];

    const { data, error } = await supabase
      .from('sale_items')
      .select('product_id, quantity, subtotal, product:products(name, unit)')
      .in('sale_id', saleIds);
    checkError(error);

    const map = new Map<string, TopProduct>();
    for (const raw of data ?? []) {
      const row = raw as unknown as {
        product_id: string;
        quantity: number;
        subtotal: number;
        product: { name: string; unit: string } | null;
      };
      const cur = map.get(row.product_id) ?? {
        product_id: row.product_id,
        name: row.product?.name ?? '—',
        unit: row.product?.unit ?? 'pcs',
        total_qty: 0,
        total_sales: 0,
      };
      cur.total_qty += Number(row.quantity);
      cur.total_sales += Number(row.subtotal);
      map.set(row.product_id, cur);
    }

    return Array.from(map.values())
      .sort((a, b) => b.total_qty - a.total_qty)
      .slice(0, 5);
  },

  /** Laporan penjualan harian dalam rentang tanggal. */
  async getSalesReport(fromIso: string, toIso: string): Promise<SalesReportRow[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('created_at, total')
      .eq('status', 'completed')
      .gte('created_at', fromIso)
      .lte('created_at', toIso)
      .order('created_at', { ascending: true });
    checkError(error);

    const byDate = new Map<string, SalesReportRow>();
    for (const raw of data ?? []) {
      const row = raw as { created_at: string; total: number };
      const key = localDateKey(new Date(row.created_at));
      const cur = byDate.get(key) ?? { date: key, revenue: 0, transactions: 0 };
      cur.revenue += Number(row.total);
      cur.transactions += 1;
      byDate.set(key, cur);
    }

    return Array.from(byDate.values());
  },
};
