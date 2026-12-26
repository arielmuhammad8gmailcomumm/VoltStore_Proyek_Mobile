import { supabase } from '@/lib/supabase';
import { callRpc, checkError, mapError } from '@/services/_helpers';

jest.mock('@/lib/supabase', () => ({
  supabase: { rpc: jest.fn() },
}));

const rpcMock = supabase.rpc as unknown as jest.Mock;

describe('_helpers.mapError — pemetaan error Supabase ke pesan pengguna', () => {
  it('INSUFFICIENT_STOCK dengan detail mengambil detail setelah titik dua', () => {
    expect(mapError(new Error('INSUFFICIENT_STOCK: stok tidak cukup untuk Produk A')).message).toBe(
      'stok tidak cukup untuk Produk A'
    );
  });

  it('INSUFFICIENT_STOCK tanpa detail memakai pesan default', () => {
    expect(mapError('INSUFFICIENT_STOCK').message).toBe('Stok tidak cukup untuk transaksi ini.');
  });

  it('UNAUTHENTICATED menjadi pesan sesi berakhir', () => {
    expect(mapError('UNAUTHENTICATED').message).toBe('Sesi berakhir. Silakan login kembali.');
  });

  it('FORBIDDEN dengan/tanpa detail', () => {
    expect(mapError('FORBIDDEN: hanya owner yang dapat meninjau').message).toBe('hanya owner yang dapat meninjau');
    expect(mapError('FORBIDDEN').message).toBe('Anda tidak memiliki izin untuk tindakan ini.');
  });

  it('NOT_FOUND dengan/tanpa detail', () => {
    expect(mapError('NOT_FOUND: produk tidak ditemukan').message).toBe('produk tidak ditemukan');
    expect(mapError('NOT_FOUND').message).toBe('Data tidak ditemukan.');
  });

  it('INVALID dengan/tanpa detail', () => {
    expect(mapError('INVALID: diskon tidak valid').message).toBe('diskon tidak valid');
    expect(mapError('INVALID').message).toBe('Data yang dimasukkan tidak valid.');
  });

  it('memetakan error umum Supabase/Postgres', () => {
    expect(mapError('duplicate key value violates unique constraint').message).toBe('Data sudah ada (duplikat).');
    expect(mapError('Invalid login credentials').message).toBe('Email atau kata sandi salah.');
    expect(mapError('User already registered').message).toBe('Email sudah terdaftar.');
    expect(mapError('JWT expired').message).toBe('Sesi berakhir. Silakan login kembali.');
    expect(mapError('invalid jwt').message).toBe('Sesi berakhir. Silakan login kembali.');
    expect(mapError('Invalid Refresh Token: refresh token not found').message).toBe('Sesi berakhir. Silakan login kembali.');
    expect(mapError('TypeError: fetch failed').message).toBe('Tidak ada koneksi internet.');
    expect(mapError('Network request failed').message).toBe('Tidak ada koneksi internet.');
    expect(mapError('Password should be at least 6 characters').message).toBe('Kata sandi minimal 6 karakter.');
  });

  it('memetakan regresi supabase-js "reading rest" menjadi pesan ramah', () => {
    expect(mapError("Cannot read properties of undefined (reading 'rest')").message).toMatch(/Gagal menghubungi server/i);
  });

  it('error tak dikenal diteruskan apa adanya, null menjadi pesan umum', () => {
    expect(mapError('pesan mentah lain').message).toBe('pesan mentah lain');
    expect(mapError(null).message).toMatch(/tidak diketahui/i);
  });

  it('mapError selalu mengembalikan instance Error', () => {
    expect(mapError('FORBIDDEN')).toBeInstanceOf(Error);
    expect(mapError({ message: 'INVALID: x' })).toBeInstanceOf(Error);
  });
});

describe('_helpers.checkError', () => {
  it('tidak melempar bila error null', () => {
    expect(() => checkError(null)).not.toThrow();
  });

  it('melempar error terpetakan bila error ada', () => {
    expect(() => checkError({ message: 'FORBIDDEN: akses ditolak' })).toThrow('akses ditolak');
    expect(() => checkError({ message: 'INVALID: x' })).toThrow('x');
  });
});

describe('_helpers.callRpc', () => {
  beforeEach(() => {
    rpcMock.mockReset();
  });

  it('memanggil supabase.rpc sebagai METHOD (this tetap terikat) dan mengembalikan data', async () => {
    // Regresi bug Tahap 1: jika rpc dipanggil terlepas dari objeknya, supabase-js
    // melempar "Cannot read properties of undefined (reading 'rest')".
    rpcMock.mockImplementation(function (this: unknown, fn: string, args: Record<string, unknown>) {
      if (this !== supabase) {
        throw new TypeError("Cannot read properties of undefined (reading 'rest')");
      }
      return Promise.resolve({ data: { id: 'sale-1', fn, args }, error: null });
    });

    const result = await callRpc('complete_sale', { p_items: [] });
    expect(rpcMock).toHaveBeenCalledWith('complete_sale', { p_items: [] });
    expect(result).toEqual({ id: 'sale-1', fn: 'complete_sale', args: { p_items: [] } });
  });

  it('memberi argumen default {} bila tidak diberikan', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    await callRpc('adjust_stock');
    expect(rpcMock).toHaveBeenCalledWith('adjust_stock', {});
  });

  it('melempar error terpetakan bila RPC mengembalikan error', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: 'FORBIDDEN: hanya kasir yang dapat membuat transaksi' } });
    await expect(callRpc('complete_sale', {})).rejects.toThrow('hanya kasir yang dapat membuat transaksi');
  });

  it('melempar pesan stok tidak cukup dari RPC', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: 'INSUFFICIENT_STOCK: stok tidak cukup untuk Kabel' } });
    await expect(callRpc('complete_sale', {})).rejects.toThrow('stok tidak cukup untuk Kabel');
  });
});
