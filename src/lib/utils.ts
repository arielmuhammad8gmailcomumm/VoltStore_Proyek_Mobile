/**
 * Utilitas umum: format angka, mata uang, tanggal, dan helper kecil.
 */

/**
 * Formatter Intl di-cache di tingkat modul (optimasi Tahap 5).
 * Membuat Intl.NumberFormat / Intl.DateTimeFormat berulang kali adalah biaya
 * terbesar pada daftar panjang; dengan cache, biaya per panggilan turun ke
 * orde sub-mikrodetik setelah pemanasan.
 */
const LOCALE = 'id-ID';

const currencyNumber = new Intl.NumberFormat(LOCALE);
const plainNumber = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});
const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
});

/** Format angka menjadi mata uang Rupiah, e.g. 1250000 -> "Rp1.250.000". */
export function formatCurrency(value: number | string | null | undefined): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (n == null || Number.isNaN(n)) return 'Rp0';
  return 'Rp' + currencyNumber.format(Math.round(n));
}

/** Format angka polos tanpa simbol, e.g. 12345.6 -> "12.346". */
export function formatNumber(value: number | string | null | undefined): string {
  const n = typeof value === 'string' ? Number(value) : value;
  if (n == null || Number.isNaN(n)) return '0';
  return plainNumber.format(Number(n));
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return dateFormatter.format(d);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return `${dateFormatter.format(d)} ${timeFormatter.format(d)}`;
}

export function formatTime(value: string | Date | null | undefined): string {
  if (!value) return '-';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '-';
  return timeFormatter.format(d);
}

/** Gabungkan daftar className string (untuk gaya kondisional). */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Ambil inisial dari nama lengkap, e.g. "Budi Santoso" -> "BS". */
export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Nama tampilan singkat untuk sapaan. Jika nama berupa email, ambil bagian
 * sebelum '@'. Mengembalikan fallback bila kosong.
 */
export function displayName(fullName: string | null | undefined, fallback = 'Pengguna'): string {
  if (!fullName) return fallback;
  const base = fullName.includes('@') ? fullName.split('@')[0] : fullName;
  const first = base.trim().split(/\s+/)[0];
  return first || fallback;
}

/** Stringify error menjadi pesan yang aman ditampilkan ke pengguna. */
export function errorMessage(err: unknown): string {
  if (err == null) return 'Terjadi kesalahan yang tidak diketahui.';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && 'message' in err) {
    const m = (err as { message?: unknown }).message;
    if (typeof m === 'string') return m;
  }
  return 'Terjadi kesalahan yang tidak diketahui.';
}

/** Prefix nomor telepon ke format tel: yang aman untuk Linking. */
export function phoneHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d+]/g, '');
  return digits.length >= 7 ? `tel:${digits}` : null;
}

export function smsHref(phone: string | null | undefined, body?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.length < 7) return null;
  return `sms:${digits}${body ? `?body=${encodeURIComponent(body)}` : ''}`;
}
