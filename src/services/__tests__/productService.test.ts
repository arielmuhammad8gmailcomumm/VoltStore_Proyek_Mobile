import { supabase } from '@/lib/supabase';
import { productService } from '@/services/productService';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

const fromMock = supabase.from as unknown as jest.Mock;

function query(result: { data?: unknown; error?: unknown }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'order', 'limit', 'insert', 'update', 'delete', 'or', 'in', 'maybeSingle', 'single']) {
    q[m] = jest.fn(() => q);
  }
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('productService', () => {
  beforeEach(() => {
    fromMock.mockReset();
  });

  it('listProducts mengambil produk + kategori, urut nama', async () => {
    const q = query({ data: [{ id: 'p1' }], error: null });
    fromMock.mockReturnValue(q);
    const rows = await productService.listProducts();
    expect(rows).toEqual([{ id: 'p1' }]);
    expect(fromMock).toHaveBeenCalledWith('products');
    const selectArg = q.select.mock.calls[0][0] as string;
    expect(selectArg).not.toContain('*');
    expect(selectArg).toContain('category:categories(id, name)');
    expect(selectArg).toContain('stock_quantity');
    expect(q.order).toHaveBeenCalledWith('name');
    expect(q.or).not.toHaveBeenCalled();
    expect(q.eq).not.toHaveBeenCalled();
  });

  it('listProducts membangun filter .or() dari kata kunci yang sudah di-trim', async () => {
    const q = query({ data: [], error: null });
    fromMock.mockReturnValue(q);
    await productService.listProducts({ search: '  lampu  ' });
    expect(q.or).toHaveBeenCalledWith(
      'name.ilike.%lampu%,brand.ilike.%lampu%,specification.ilike.%lampu%,barcode.ilike.%lampu%'
    );
  });

  it('listProducts menetralkan karakter , ( ) pada kata kunci agar filter PostgREST tidak rusak (BUG-T4-01)', async () => {
    const q = query({ data: [], error: null });
    fromMock.mockReturnValue(q);
    await productService.listProducts({ search: '  TV, LED (32)  ' });
    const filter = q.or.mock.calls[0][0] as string;
    expect(filter).toContain('name.ilike.%TV LED 32%');
    // tidak ada koma/kurung liar di dalam nilai pola (koma hanya pemisah antar kolom)
    const values = filter.split(',').map((part) => part.split('.ilike.')[1]);
    for (const v of values) {
      expect(v).not.toMatch(/[()]/);
      expect(v).toBe('%TV LED 32%');
    }
  });

  it('listProducts memfilter kategori dan stok kritis di sisi klien', async () => {
    const q = query({
      data: [
        { id: 'p1', stock_quantity: 2, min_stock: 5 },
        { id: 'p2', stock_quantity: 10, min_stock: 5 },
        { id: 'p3', stock_quantity: 5, min_stock: 5 },
      ],
      error: null,
    });
    fromMock.mockReturnValue(q);
    const low = await productService.listProducts({ categoryId: 'cat-1', onlyLowStock: true });
    expect(q.eq).toHaveBeenCalledWith('category_id', 'cat-1');
    expect(low.map((p) => p.id)).toEqual(['p1', 'p3']);
  });

  it('listProducts melempar error terpetakan', async () => {
    fromMock.mockReturnValue(query({ data: null, error: { message: 'UNAUTHENTICATED' } }));
    await expect(productService.listProducts()).rejects.toThrow('Sesi berakhir. Silakan login kembali.');
  });

  it('getProduct mengembalikan produk atau null', async () => {
    const found = query({ data: { id: 'p1', name: 'Kabel' }, error: null });
    fromMock.mockReturnValueOnce(found);
    await expect(productService.getProduct('p1')).resolves.toEqual({ id: 'p1', name: 'Kabel' });
    expect(found.eq).toHaveBeenCalledWith('id', 'p1');

    fromMock.mockReturnValueOnce(query({ data: null, error: null }));
    await expect(productService.getProduct('x')).resolves.toBeNull();
  });

  it('findByBarcode mencari berdasarkan kolom barcode', async () => {
    const q = query({ data: { id: 'p1', barcode: '8992755120004' }, error: null });
    fromMock.mockReturnValue(q);
    const p = await productService.findByBarcode('8992755120004');
    expect(p).toEqual({ id: 'p1', barcode: '8992755120004' });
    expect(q.eq).toHaveBeenCalledWith('barcode', '8992755120004');
    expect(q.maybeSingle).toHaveBeenCalled();
  });

  it('createProduct melakukan insert lalu select().single()', async () => {
    const q = query({ data: { id: 'new-1', name: 'Lampu' }, error: null });
    fromMock.mockReturnValue(q);
    const created = await productService.createProduct({
      name: 'Lampu',
      unit: 'pcs',
      cost_price: 5000,
      sale_price: 8000,
      min_stock: 3,
    });
    expect(created).toEqual({ id: 'new-1', name: 'Lampu' });
    expect(q.insert).toHaveBeenCalledWith(expect.objectContaining({ name: 'Lampu', sale_price: 8000 }));
    expect(q.select).toHaveBeenCalled();
    expect(q.single).toHaveBeenCalled();
  });

  it('updateProduct memperbarui berdasarkan id', async () => {
    const q = query({ data: { id: 'p1', name: 'Baru' }, error: null });
    fromMock.mockReturnValue(q);
    const updated = await productService.updateProduct('p1', { name: 'Baru' });
    expect(updated).toEqual({ id: 'p1', name: 'Baru' });
    expect(q.update).toHaveBeenCalledWith({ name: 'Baru' });
    expect(q.eq).toHaveBeenCalledWith('id', 'p1');
  });

  it('setProductActive & deleteProduct memanggil update/delete dengan id', async () => {
    const q1 = query({ error: null });
    fromMock.mockReturnValueOnce(q1);
    await productService.setProductActive('p1', false);
    expect(q1.update).toHaveBeenCalledWith({ is_active: false });
    expect(q1.eq).toHaveBeenCalledWith('id', 'p1');

    const q2 = query({ error: null });
    fromMock.mockReturnValueOnce(q2);
    await productService.deleteProduct('p1');
    expect(q2.delete).toHaveBeenCalled();
    expect(q2.eq).toHaveBeenCalledWith('id', 'p1');
  });

  it('listCategories & createCategory', async () => {
    const listQ = query({ data: [{ id: 'c1', name: 'Kabel' }], error: null });
    fromMock.mockReturnValueOnce(listQ);
    await expect(productService.listCategories()).resolves.toEqual([{ id: 'c1', name: 'Kabel' }]);
    expect(listQ.order).toHaveBeenCalledWith('name');

    const createQ = query({ data: { id: 'c2', name: 'Lampu' }, error: null });
    fromMock.mockReturnValueOnce(createQ);
    await expect(productService.createCategory('Lampu')).resolves.toEqual({ id: 'c2', name: 'Lampu' });
    expect(createQ.insert).toHaveBeenCalledWith({ name: 'Lampu' });
  });

  it('memetakan error duplikat menjadi pesan ramah', async () => {
    fromMock.mockReturnValue(query({ data: null, error: { message: 'duplicate key value violates unique constraint' } }));
    await expect(productService.createCategory('Kabel')).rejects.toThrow('Data sudah ada (duplikat).');
  });
});
