import { cartCount, cartSubtotal, useCartStore } from '@/stores/cart';
import type { Product } from '@/types';

function makeProduct(id: string, salePrice: number, name = `Produk ${id}`): Product {
  return {
    id,
    category_id: null,
    name,
    barcode: null,
    brand: null,
    specification: null,
    unit: 'pcs',
    cost_price: salePrice * 0.7,
    sale_price: salePrice,
    min_stock: 2,
    stock_quantity: 10,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  } as Product;
}

describe('cart store (Zustand)', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('mulai dengan keranjang kosong', () => {
    expect(useCartStore.getState().items).toEqual([]);
    expect(cartSubtotal(useCartStore.getState().items)).toBe(0);
    expect(cartCount(useCartStore.getState().items)).toBe(0);
  });

  it('add menambahkan produk baru dengan kuantitas default 1', () => {
    const p = makeProduct('p1', 10000);
    useCartStore.getState().add(p);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({ product: p, quantity: 1 });
  });

  it('add produk yang sama menambah kuantitas (bukan duplikat baris)', () => {
    const p = makeProduct('p1', 10000);
    useCartStore.getState().add(p);
    useCartStore.getState().add(p, 2);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(3);
  });

  it('setQuantity mengubah kuantitas item yang ada', () => {
    const p = makeProduct('p1', 10000);
    useCartStore.getState().add(p);
    useCartStore.getState().setQuantity('p1', 5);
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('setQuantity <= 0 menghapus item dari keranjang', () => {
    const p = makeProduct('p1', 10000);
    useCartStore.getState().add(p, 2);
    useCartStore.getState().setQuantity('p1', 0);
    expect(useCartStore.getState().items).toEqual([]);
    useCartStore.getState().add(p, 2);
    useCartStore.getState().setQuantity('p1', -3);
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('setQuantity untuk produk yang tidak ada tidak mengubah keranjang', () => {
    const p = makeProduct('p1', 10000);
    useCartStore.getState().add(p);
    useCartStore.getState().setQuantity('tidak-ada', 9);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('remove menghapus item berdasarkan product.id', () => {
    const a = makeProduct('a', 1000);
    const b = makeProduct('b', 2000);
    useCartStore.getState().add(a);
    useCartStore.getState().add(b);
    useCartStore.getState().remove('a');
    expect(useCartStore.getState().items.map((i) => i.product.id)).toEqual(['b']);
  });

  it('clear mengosongkan seluruh keranjang', () => {
    useCartStore.getState().add(makeProduct('a', 1000), 2);
    useCartStore.getState().add(makeProduct('b', 2000));
    useCartStore.getState().clear();
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('cartSubtotal menghitung total harga jual × kuantitas (string price aman)', () => {
    const a = makeProduct('a', 12500);
    const b = { ...makeProduct('b', 0), sale_price: '5000' as unknown as number };
    const items = [
      { product: a, quantity: 2 },
      { product: b, quantity: 3 },
    ];
    expect(cartSubtotal(items)).toBe(40000);
  });

  it('cartCount menjumlahkan seluruh kuantitas', () => {
    const items = [
      { product: makeProduct('a', 1000), quantity: 2 },
      { product: makeProduct('b', 2000), quantity: 4 },
    ];
    expect(cartCount(items)).toBe(6);
  });
});
