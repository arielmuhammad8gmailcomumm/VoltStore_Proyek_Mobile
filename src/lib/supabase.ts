import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { config } from '@/constants/config';
import { secureStorage } from './storage';

/**
 * Client Supabase terpusat. Seluruh layanan memakai instance tunggal ini —
 * tidak ada query Supabase yang tersebar di layar.
 *
 * Catatan: client dibuat tanpa generic `Database` karena tangan-menulis tipe
 * generik supabase-js v2 rapuh terhadap perubahan versi. Tipe domain
 * (Product, Sale, dst.) didefinisikan di src/types dan di-cast pada lapisan
 * service sehingga layar tetap bertipe.
 *
 * Ketika env belum dikonfigurasi, client dibuat dengan URL placeholder agar
 * import tetap valid; layanan memeriksa `config.isSupabaseConfigured`.
 */
const supabaseUrl = config.supabaseUrl || 'https://placeholder.supabase.co';
const supabaseKey = config.supabaseAnonKey || 'public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export function isSupabaseConfigured(): boolean {
  return config.isSupabaseConfigured;
}
