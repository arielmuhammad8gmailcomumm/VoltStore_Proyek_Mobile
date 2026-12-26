import { contrastRatio, hexToRgb, meetsWCAG, relativeLuminance } from '@/lib/color';

describe('color — WCAG 2.1', () => {
  it('hexToRgb mem-parsing format 3 dan 6 digit', () => {
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb('#2563EB')).toEqual({ r: 37, g: 99, b: 235 });
    expect(hexToRgb('0F172A')).toEqual({ r: 15, g: 23, b: 42 });
  });

  it('hexToRgb menolak warna tidak valid', () => {
    expect(() => hexToRgb('#12')).toThrow(/tidak valid/i);
    expect(() => hexToRgb('merah')).toThrow(/tidak valid/i);
  });

  it('relativeLuminance: hitam 0, putih 1', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBe(1);
  });

  it('contrastRatio: hitam-putih 21:1 dan warna sama 1:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#2563EB', '#2563EB')).toBeCloseTo(1, 5);
    // simetris
    expect(contrastRatio('#2563EB', '#FFFFFF')).toBeCloseTo(contrastRatio('#FFFFFF', '#2563EB'), 5);
  });

  it('meetsWCAG memakai ambang 4.5 (normal) dan 3.0 (teks besar)', () => {
    expect(meetsWCAG('#0F172A', '#FFFFFF')).toBe(true);
    expect(meetsWCAG('#FFFFFF', '#FFFFFF')).toBe(false);
    // #15803D di atas #DCFCE7 = 4.57 (lulus normal)
    expect(meetsWCAG('#15803D', '#DCFCE7')).toBe(true);
    // #2563EB di atas #DBEAFE lama = 4.24 (gagal normal, lulus teks besar)
    expect(meetsWCAG('#2563EB', '#DBEAFE')).toBe(false);
    expect(meetsWCAG('#2563EB', '#DBEAFE', true)).toBe(true);
  });
});
