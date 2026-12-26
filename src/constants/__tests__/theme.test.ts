import { colors, touchTarget } from '@/constants/theme';
import { contrastRatio, meetsWCAG } from '@/lib/color';

describe('theme — jaminan kontras WCAG AA (Tahap 4)', () => {
  const pairs: [string, string, string][] = [
    ['text di atas background', colors.text, colors.background],
    ['text di atas surface', colors.text, colors.surface],
    ['textSecondary di atas surface', colors.textSecondary, colors.surface],
    ['textMuted di atas background', colors.textMuted, colors.background],
    ['textMuted di atas surface', colors.textMuted, colors.surface],
    ['textMuted di atas surfaceAlt', colors.textMuted, colors.surfaceAlt],
    ['white di atas primary', colors.white, colors.primary],
    ['white di atas primaryDark', colors.white, colors.primaryDark],
    ['white di atas success (toast)', colors.white, colors.success],
    ['white di atas danger (toast/tombol)', colors.white, colors.danger],
    ['primaryDark di atas primaryLight (badge)', colors.primaryDark, colors.primaryLight],
    ['success di atas successLight (badge)', colors.success, colors.successLight],
    ['warningDark di atas warningLight (badge)', colors.warningDark, colors.warningLight],
    ['danger di atas dangerLight (badge)', colors.danger, colors.dangerLight],
    ['infoDark di atas infoLight (badge)', colors.infoDark, colors.infoLight],
    ['danger di atas surfaceAlt (pesan error)', colors.danger, colors.surfaceAlt],
    ['danger di atas surface', colors.danger, colors.surface],
    ['success di atas surface (ikon/teks)', colors.success, colors.surface],
  ];

  it.each(pairs)('%s memenuhi ambang 4.5:1', (_name, fg, bg) => {
    expect(meetsWCAG(fg, bg)).toBe(true);
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('touchTarget minimal 44dp (pedoman aksesibilitas Android/iOS)', () => {
    expect(touchTarget).toBeGreaterThanOrEqual(44);
  });
});
