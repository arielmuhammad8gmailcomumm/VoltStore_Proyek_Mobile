/**
 * Konfigurasi aplikasi terpusat.
 * Nilai Supabase dibaca dari environment (EXPO_PUBLIC_*) yang disediakan
 * melalui file .env lokal — jangan pernah hardcode secret di sini.
 */

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const config = {
  appName: 'VoltStore',
  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_ANON_KEY,
  isSupabaseConfigured: SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0,
  currencyLocale: 'id-ID',
  currencyCode: 'IDR',
  lowStockThresholdDefault: 5,
  /** Milidetik staleTime default untuk TanStack Query. */
  queryStaleTimeMs: 30_000,
} as const;
