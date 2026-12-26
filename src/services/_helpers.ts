import { supabase } from '@/lib/supabase';
import { errorMessage } from '@/lib/utils';

/**
 * Ubah error Supabase menjadi pesan yang aman & mudah dipahami pengguna.
 * Tidak pernah menampilkan pesan database mentah yang sensitif.
 */
export function mapError(err: unknown): Error {
  const raw = errorMessage(err);

  if (/INSUFFICIENT_STOCK/i.test(raw)) {
    const m = raw.match(/INSUFFICIENT_STOCK:\s*(.+)/i);
    return new Error(m ? m[1] : 'Stok tidak cukup untuk transaksi ini.');
  }
  if (/UNAUTHENTICATED/i.test(raw)) return new Error('Sesi berakhir. Silakan login kembali.');
  if (/FORBIDDEN/i.test(raw)) {
    const m = raw.match(/FORBIDDEN:\s*(.+)/i);
    return new Error(m ? m[1] : 'Anda tidak memiliki izin untuk tindakan ini.');
  }
  if (/NOT_FOUND/i.test(raw)) {
    const m = raw.match(/NOT_FOUND:\s*(.+)/i);
    return new Error(m ? m[1] : 'Data tidak ditemukan.');
  }
  // Tahap 4 (BUG-T4-03): pola spesifik yang mengandung kata "invalid"
  // ("Invalid login credentials", "invalid jwt") dicek SEBELUM pola generik
  // /INVALID/ agar pesannya tidak tertimpa "Data tidak valid".
  if (/duplicate key/i.test(raw)) return new Error('Data sudah ada (duplikat).');
  if (/invalid login credentials/i.test(raw)) return new Error('Email atau kata sandi salah.');
  if (/already registered/i.test(raw)) return new Error('Email sudah terdaftar.');
  if (/jwt expired|invalid jwt|refresh token/i.test(raw)) return new Error('Sesi berakhir. Silakan login kembali.');
  if (/fetch failed|network request failed/i.test(raw)) return new Error('Tidak ada koneksi internet.');
  if (/password should be/i.test(raw)) return new Error('Kata sandi minimal 6 karakter.');
  if (/reading 'rest'|reading \"rest\"/i.test(raw)) {
    return new Error('Gagal menghubungi server. Muat ulang aplikasi lalu coba lagi.');
  }
  if (/INVALID/i.test(raw)) {
    const m = raw.match(/INVALID:\s*(.+)/i);
    return new Error(m ? m[1] : 'Data yang dimasukkan tidak valid.');
  }
  return new Error(raw);
}

/** Buang error Supabase (PostgrestError) bila ada. */
export function checkError(error: { message: string } | null): void {
  if (error) throw mapError(error);
}

/**
 * Panggil RPC Supabase dengan penanganan error terpusat.
 *
 * PENTING: panggil sebagai METHOD pada objek client agar `this` tetap terikat.
 * Jika `supabase.rpc` diambil ke variabel lalu dipanggil terpisah, `this` hilang
 * dan supabase-js melempar "Cannot read properties of undefined (reading 'rest')".
 */
export async function callRpc(fn: string, args: Record<string, unknown> = {}): Promise<unknown> {
  const client = supabase as unknown as {
    rpc: (
      f: string,
      a?: Record<string, unknown>
    ) => Promise<{ data: unknown; error: { message: string } | null }>;
  };
  const { data, error } = await client.rpc(fn, args);
  if (error) throw mapError(error);
  return data;
}
