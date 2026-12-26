import {
  cn,
  displayName,
  errorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatTime,
  initials,
  phoneHref,
  smsHref,
} from '@/lib/utils';

describe('utils — format angka & mata uang', () => {
  it('formatCurrency memformat angka menjadi Rupiah tanpa desimal', () => {
    expect(formatCurrency(1250000)).toBe('Rp1.250.000');
    expect(formatCurrency('1500')).toBe('Rp1.500');
    expect(formatCurrency(1234.6)).toBe('Rp1.235');
  });

  it('formatCurrency mengembalikan Rp0 untuk nilai kosong/NaN', () => {
    expect(formatCurrency(null)).toBe('Rp0');
    expect(formatCurrency(undefined)).toBe('Rp0');
    expect(formatCurrency(Number.NaN)).toBe('Rp0');
    expect(formatCurrency('bukan-angka')).toBe('Rp0');
  });

  it('formatNumber memakai pemisah ribuan id-ID dan maksimal 2 desimal', () => {
    expect(formatNumber(12345.6)).toBe('12.345,6');
    expect(formatNumber(1234567)).toBe('1.234.567');
    expect(formatNumber('2500')).toBe('2.500');
  });

  it('formatNumber mengembalikan 0 untuk nilai kosong/NaN', () => {
    expect(formatNumber(null)).toBe('0');
    expect(formatNumber(undefined)).toBe('0');
    expect(formatNumber('x')).toBe('0');
  });
});

describe('utils — format tanggal & waktu', () => {
  const sample = '2026-12-25T10:30:00';

  it('formatDate memformat tanggal Indonesia', () => {
    expect(formatDate(sample)).toBe('25 Des 2026');
    expect(formatDate(new Date(sample))).toBe('25 Des 2026');
  });

  it('formatDate mengembalikan "-" untuk nilai kosong/tidak valid', () => {
    expect(formatDate(null)).toBe('-');
    expect(formatDate(undefined)).toBe('-');
    expect(formatDate('bukan-tanggal')).toBe('-');
  });

  it('formatDateTime & formatTime memformat jam lokal', () => {
    expect(formatDateTime(sample)).toBe('25 Des 2026 10.30');
    expect(formatTime(sample)).toBe('10.30');
    expect(formatDateTime(null)).toBe('-');
    expect(formatTime('invalid')).toBe('-');
  });
});

describe('utils — helper teks', () => {
  it('cn menggabungkan class truthy saja', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
    expect(cn()).toBe('');
  });

  it('initials mengambil maksimal dua huruf awal', () => {
    expect(initials('Budi Santoso')).toBe('BS');
    expect(initials('budi santoso wijaya')).toBe('BS');
    expect(initials('  ')).toBe('?');
    expect(initials(null)).toBe('?');
  });

  it('displayName mengambil nama depan atau bagian sebelum @', () => {
    expect(displayName('Budi Santoso')).toBe('Budi');
    expect(displayName('budi@mail.com')).toBe('budi');
    expect(displayName('')).toBe('Pengguna');
    expect(displayName(null, 'Tamu')).toBe('Tamu');
  });

  it('errorMessage menormalkan berbagai bentuk error', () => {
    expect(errorMessage(null)).toMatch(/tidak diketahui/i);
    expect(errorMessage('pesan')).toBe('pesan');
    expect(errorMessage(new Error('boom'))).toBe('boom');
    expect(errorMessage({ message: 'objek' })).toBe('objek');
    expect(errorMessage({ message: 123 })).toMatch(/tidak diketahui/i);
    expect(errorMessage(42)).toMatch(/tidak diketahui/i);
  });
});

describe('utils — telephony', () => {
  it('phoneHref membuat tautan tel: dari nomor valid', () => {
    expect(phoneHref('0812-3456-7890')).toBe('tel:081234567890');
    expect(phoneHref('+62 812 3456 7890')).toBe('tel:+6281234567890');
  });

  it('phoneHref menolak nomor kosong atau terlalu pendek', () => {
    expect(phoneHref(null)).toBeNull();
    expect(phoneHref('12345')).toBeNull();
    expect(phoneHref('abc')).toBeNull();
  });

  it('smsHref menyertakan body ter-encode bila diberikan', () => {
    expect(smsHref('0812-3456-7890', 'Halo dunia')).toBe('sms:081234567890?body=Halo%20dunia');
    expect(smsHref('08123456789')).toBe('sms:08123456789');
    expect(smsHref('123')).toBeNull();
    expect(smsHref(null)).toBeNull();
  });
});
