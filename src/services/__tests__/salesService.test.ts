import { supabase } from '@/lib/supabase';
import { salesService } from '@/services/salesService';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn(), rpc: jest.fn() },
}));

const fromMock = supabase.from as unknown as jest.Mock;
const rpcMock = supabase.rpc as unknown as jest.Mock;

function query(result: { data?: unknown; error?: unknown }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'order', 'limit', 'insert', 'update', 'delete', 'or', 'in', 'gte', 'lte', 'maybeSingle', 'single']) {
    q[m] = jest.fn(() => q);
  }
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('salesService', () => {
  beforeEach(() => {
    fromMock.mockReset();
    rpcMock.mockReset();
  });

  it('completeSale memanggil RPC complete_sale dengan argumen lengkap & default', async () => {
    rpcMock.mockResolvedValue({ data: 'sale-uuid-1', error: null });
    const id = await salesService.completeSale({
      items: [{ product_id: 'p1', quantity: 2 }],
      payment_method: 'cash',
    });
    expect(id).toBe('sale-uuid-1');
    expect(rpcMock).toHaveBeenCalledWith('complete_sale', {
      p_items: [{ product_id: 'p1', quantity: 2 }],
      p_payment_method: 'cash',
      p_customer_name: null,
      p_discount: 0,
    });
  });

  it('completeSale meneruskan customer_name & discount bila diisi', async () => {
    rpcMock.mockResolvedValue({ data: 'sale-2', error: null });
    await salesService.completeSale({
      items: [{ product_id: 'p2', quantity: 1 }],
      payment_method: 'qris',
      customer_name: 'Budi',
      discount: 5000,
    });
    expect(rpcMock).toHaveBeenCalledWith('complete_sale', {
      p_items: [{ product_id: 'p2', quantity: 1 }],
      p_payment_method: 'qris',
      p_customer_name: 'Budi',
      p_discount: 5000,
    });
  });

  it('completeSale memetakan error RPC (stok tidak cukup)', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: 'INSUFFICIENT_STOCK: stok tidak cukup untuk Kabel' } });
    await expect(
      salesService.completeSale({ items: [{ product_id: 'p1', quantity: 99 }], payment_method: 'cash' })
    ).rejects.toThrow('stok tidak cukup untuk Kabel');
  });

  it('listSales mengambil sales terbaru dengan limit default 100', async () => {
    const q = query({ data: [{ id: 's1' }], error: null });
    fromMock.mockReturnValue(q);
    const rows = await salesService.listSales();
    expect(rows).toEqual([{ id: 's1' }]);
    expect(fromMock).toHaveBeenCalledWith('sales');
    const selectArg = q.select.mock.calls[0][0] as string;
    expect(selectArg).not.toContain('*');
    expect(selectArg).toContain('total');
    expect(q.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(q.limit).toHaveBeenCalledWith(100);
  });

  it('listSales menghormati limit kustom dan mengembalikan [] bila data null', async () => {
    const q = query({ data: null, error: null });
    fromMock.mockReturnValue(q);
    await expect(salesService.listSales(10)).resolves.toEqual([]);
    expect(q.limit).toHaveBeenCalledWith(10);
  });

  it('listSales melempar error terpetakan', async () => {
    fromMock.mockReturnValue(query({ data: null, error: { message: 'FORBIDDEN: akses ditolak' } }));
    await expect(salesService.listSales()).rejects.toThrow('akses ditolak');
  });

  it('getSale mengembalikan null bila transaksi tidak ditemukan', async () => {
    const q = query({ data: null, error: null });
    fromMock.mockReturnValue(q);
    await expect(salesService.getSale('tidak-ada')).resolves.toBeNull();
    expect(q.eq).toHaveBeenCalledWith('id', 'tidak-ada');
  });

  it('getSale menggabungkan sale dengan sale_items', async () => {
    const saleQ = query({ data: { id: 's1', total: 50000 }, error: null });
    const itemsQ = query({ data: [{ id: 'i1', product: { id: 'p1', name: 'Kabel', unit: 'pcs' } }], error: null });
    fromMock.mockReturnValueOnce(saleQ).mockReturnValueOnce(itemsQ);
    const sale = await salesService.getSale('s1');
    expect(sale).toEqual({
      id: 's1',
      total: 50000,
      items: [{ id: 'i1', product: { id: 'p1', name: 'Kabel', unit: 'pcs' } }],
    });
    expect(fromMock).toHaveBeenNthCalledWith(2, 'sale_items');
    expect(itemsQ.eq).toHaveBeenCalledWith('sale_id', 's1');
  });

  it('listSaleItems memfilter berdasarkan sale_id', async () => {
    const q = query({ data: [{ id: 'i1' }], error: null });
    fromMock.mockReturnValue(q);
    const items = await salesService.listSaleItems('s1');
    expect(items).toEqual([{ id: 'i1' }]);
    expect(q.eq).toHaveBeenCalledWith('sale_id', 's1');
  });

  it('requestCancellation memanggil RPC request_cancellation dan mengembalikan id string', async () => {
    rpcMock.mockResolvedValue({ data: 'req-1', error: null });
    const id = await salesService.requestCancellation('s1', 'Salah input');
    expect(id).toBe('req-1');
    expect(rpcMock).toHaveBeenCalledWith('request_cancellation', { p_sale_id: 's1', p_reason: 'Salah input' });
  });
});
