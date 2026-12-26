/**
 * Utilitas warna & kontras WCAG 2.1 (digunakan audit aksesibilitas Tahap 4).
 * Rumus luminans relatif mengikuti WCAG 2.1 §1.4.3:
 *   L = 0.2126 R + 0.7152 G + 0.0722 B  (kanal sRGB ter-linearisasi)
 *   rasio = (L1 + 0.05) / (L2 + 0.05), L1 = luminans lebih terang.
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

/** Parse warna hex #RGB atau #RRGGBB menjadi {r,g,b} 0..255. */
export function hexToRgb(hex: string): RGB {
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) {
    throw new Error(`Warna hex tidak valid: ${hex}`);
  }
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function channelLuminance(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Luminans relatif 0..1 untuk warna hex. */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

/** Rasio kontras antara dua warna hex (1..21). */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Apakah pasangan warna memenuhi WCAG AA untuk teks normal (≥ 4.5) / teks besar (≥ 3). */
export function meetsWCAG(a: string, b: string, largeText = false): boolean {
  return contrastRatio(a, b) >= (largeText ? 3 : 4.5);
}
