import { supabase } from '@/lib/supabase';
import { reportService } from '@/services/reportService';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

const fromMock = supabase.from as unknown as jest.Mock;

function query(result: { data?: unknown; error?: unknown }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'gte', 'lte', 'in', 'order', 'limit', 'maybeSingle', 'single']) q[m] = jest.fn(() => q);
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('reportService', () => {
  beforeEach(() => {
    fromMock.mockReset();
  });

  describe('getOwnerDashboard', () => {
    it('menghitung omzet, transaksi, stok kritis, total produk, dan estimasi laba kotor', async () => {
      const todaySales = query({
        data: [
          { id: 's1', total: '100000' },
          { id: 's2', total: 50000 },
        ],
        error: null,
      });
      const monthSales = query({
        data: [
          { id: 's1', total: '100000' },
          { id: 's2', total: 50000 },
          { id: 's3', total: 200000 },
        ],
        error: null,
      });
      const products = query({
        data: [
          { id: 'p1', stock_quantity: 2, min_stock: 5 },
          { id: 'p2', stock_quantity: 10, min_stock: 5 },
          { id: 'p3', stock_quantity: 5, min_stock: 5 },
        ],
        error: null,
      });
      const items = query({
        data: [
          { quantity: 2, unit_price: 60000, product: { cost_price: 40000 } },
          { quantity: 1, unit_price: 30000, product: null },
        ],
        error: null,
      });
      fromMock
        .mockReturnValueOnce(todaySales)
        .mockReturnValueOnce(monthSales)
        .mockReturnValueOnce(products)
        .mockReturnValueOnce(items);

      const dash = await reportService.getOwnerDashboard();

      expect(dash).toEqual({
        today_revenue: 150000,
        today_transactions: 2,
        month_revenue: 350000,
        low_stock_count: 2,
        total_products: 3,
        gross_profit_today: 70000,
      });
      expect(todaySales.eq).toHaveBeenCalledWith('status', 'completed');
      expect(todaySales.gte).toHaveBeenCalledWith('created_at', expect.any(String));
      expect(items.in).toHaveBeenCalledWith('sale_id', ['s1', 's2']);
    });

    it('tidak mengambil sale_items bila tidak ada penjualan hari ini', async () => {
      const empty = query({ data: [], error: null });
      const products = query({ data: [{ id: 'p1', stock_quantity: 10, min_stock: 5 }], error: null });
      fromMock.mockReturnValueOnce(empty).mockReturnValueOnce(query({ data: [], error: null })).mockReturnValueOnce(products);

      const dash = await reportService.getOwnerDashboard();
      expect(dash.today_revenue).toBe(0);
      expect(dash.today_transactions).toBe(0);
      expect(dash.gross_profit_today).toBe(0);
      expect(dash.low_stock_count).toBe(0);
      expect(dash.total_products).toBe(1);
      expect(fromMock).toHaveBeenCalledTimes(3);
    });

    it('melempar error terpetakan bila query produk gagal', async () => {
      fromMock
        .mockReturnValueOnce(query({ data: [], error: null }))
        .mockReturnValueOnce(query({ data: [], error: null }))
        .mockReturnValueOnce(query({ data: null, error: { message: 'FORBIDDEN: akses ditolak' } }));
      await expect(reportService.getOwnerDashboard()).rejects.toThrow('akses ditolak');
    });

    it('melempar error bila query sale_items gagal', async () => {
      fromMock
        .mockReturnValueOnce(query({ data: [{ id: 's1', total: 1000 }], error: null }))
        .mockReturnValueOnce(query({ data: [{ id: 's1', total: 1000 }], error: null }))
        .mockReturnValueOnce(query({ data: [], error: null }))
        .mockReturnValueOnce(query({ data: null, error: { message: 'NOT_FOUND: item hilang' } }));
      await expect(reportService.getOwnerDashboard()).rejects.toThrow('item hilang');
    });
  });

  describe('getCashierDashboard', () => {
    it('menghitung transaksi & omzet hari ini milik kasir', async () => {
      fromMock.mockReturnValueOnce(query({ data: [{ id: 's1', total: 25000 }, { id: 's2', total: '15000' }], error: null }));
      await expect(reportService.getCashierDashboard()).resolves.toEqual({ today_transactions: 2, today_revenue: 40000 });
    });
  });

  describe('getTopProducts', () => {
    it('mengembalikan [] tanpa query sale_items bila tidak ada penjualan', async () => {
      fromMock.mockReturnValueOnce(query({ data: [], error: null }));
      await expect(reportService.getTopProducts(7)).resolves.toEqual([]);
      expect(fromMock).toHaveBeenCalledTimes(1);
    });

    it('mengambil item lewat sales.id (bukan sale_items.created_at), agregasi, urut qty, top 5', async () => {
      const salesQ = query({ data: [{ id: 's1' }, { id: 's2' }], error: null });
      const rows = [
        { product_id: 'p1', quantity: 2, subtotal: 20000, product: { name: 'Kabel', unit: 'pcs' } },
        { product_id: 'p2', quantity: 6, subtotal: 60000, product: { name: 'Lampu', unit: 'pcs' } },
        { product_id: 'p1', quantity: 3, subtotal: 30000, product: { name: 'Kabel', unit: 'pcs' } },
        { product_id: 'p3', quantity: 4, subtotal: 40000, product: null },
        { product_id: 'p4', quantity: 1, subtotal: 10000, product: { name: 'Saklar', unit: 'unit' } },
        { product_id: 'p5', quantity: 2, subtotal: 30000, product: { name: 'Stopkontak', unit: 'pcs' } },
        { product_id: 'p6', quantity: 3, subtotal: 15000, product: { name: 'Steker', unit: 'pcs' } },
      ];
      const itemsQ = query({ data: rows, error: null });
      fromMock.mockReturnValueOnce(salesQ).mockReturnValueOnce(itemsQ);

      const top = await reportService.getTopProducts(7);

      const selectArg = itemsQ.select.mock.calls[0][0] as string;
      expect(selectArg).not.toMatch(/created_at/);
      expect(selectArg).toContain('product:products(name, unit)');
      expect(itemsQ.in).toHaveBeenCalledWith('sale_id', ['s1', 's2']);
      expect(top).toHaveLength(5);
      expect(top[0]).toEqual({ product_id: 'p2', name: 'Lampu', unit: 'pcs', total_qty: 6, total_sales: 60000 });
      expect(top[1]).toEqual({ product_id: 'p1', name: 'Kabel', unit: 'pcs', total_qty: 5, total_sales: 50000 });
      // produk null memakai fallback nama '—' dan unit 'pcs'
      expect(top[2]).toEqual({ product_id: 'p3', name: '—', unit: 'pcs', total_qty: 4, total_sales: 40000 });
      expect(top.map((t) => t.product_id)).toEqual(['p2', 'p1', 'p3', 'p6', 'p5']);
    });

    it('memetakan error query sales', async () => {
      fromMock.mockReturnValueOnce(query({ data: null, error: { message: 'FORBIDDEN: akses ditolak' } }));
      await expect(reportService.getTopProducts()).rejects.toThrow('akses ditolak');
    });
  });

  describe('getSalesReport', () => {
    it('mengelompokkan penjualan per tanggal LOKAL dan menjumlahkan omzet/transaksi', async () => {
      // Dibuat dari komponen waktu lokal agar hasil tidak bergantung zona waktu mesin uji.
      const pagi = new Date(2026, 11, 25, 0, 30, 0);
      const siang = new Date(2026, 11, 25, 13, 0, 0);
      const besok = new Date(2026, 11, 26, 9, 0, 0);
      const q = query({
        data: [
          { created_at: pagi.toISOString(), total: 10000 },
          { created_at: siang.toISOString(), total: '25000' },
          { created_at: besok.toISOString(), total: 50000 },
        ],
        error: null,
      });
      fromMock.mockReturnValue(q);

      const report = await reportService.getSalesReport('2026-12-25T00:00:00.000Z', '2026-12-26T23:59:59.000Z');

      expect(report).toEqual([
        { date: '2026-12-25', revenue: 35000, transactions: 2 },
        { date: '2026-12-26', revenue: 50000, transactions: 1 },
      ]);
      expect(q.eq).toHaveBeenCalledWith('status', 'completed');
      expect(q.gte).toHaveBeenCalledWith('created_at', '2026-12-25T00:00:00.000Z');
      expect(q.lte).toHaveBeenCalledWith('created_at', '2026-12-26T23:59:59.000Z');
      expect(q.order).toHaveBeenCalledWith('created_at', { ascending: true });
    });

    it('mengembalikan array kosong bila tidak ada data', async () => {
      fromMock.mockReturnValue(query({ data: null, error: null }));
      await expect(reportService.getSalesReport('a', 'b')).resolves.toEqual([]);
    });

    it('memetakan error query', async () => {
      fromMock.mockReturnValue(query({ data: null, error: { message: 'UNAUTHENTICATED' } }));
      await expect(reportService.getSalesReport('a', 'b')).rejects.toThrow('Sesi berakhir. Silakan login kembali.');
    });
  });
});
