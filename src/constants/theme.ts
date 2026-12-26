/**
 * VoltStore Design System
 * Palet warna, tipografi, spacing, radius, dan elevation yang konsisten
 * untuk seluruh aplikasi. Aplikasi memakai mode terang (light) agar kontras
 * retail management app tetap konsisten di semua perangkat.
 */

export const colors = {
  // Brand
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#E8F1FF',
  accent: '#F59E0B',
  volt: '#FACC15',

  // Neutrals
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Text
  text: '#0F172A',
  textSecondary: '#475569',
  // Tahap 4: digelapkan dari #64748B agar memenuhi WCAG AA (>= 4.5:1) di
  // surfaceAlt (#F1F5F9) dan background (#F5F7FA).
  textMuted: '#5F6C80',
  textInverse: '#FFFFFF',
  textOnPrimary: '#FFFFFF',

  // Semantic
  // Tahap 4: success & danger digelapkan agar teks/ikon memenuhi WCAG AA di
  // atas varian Light-nya dan teks putih di atasnya (toast/tombol danger).
  success: '#15803D',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningDark: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  info: '#0EA5E9',
  infoDark: '#0369A1',
  infoLight: '#E0F2FE',

  // Misc
  overlay: 'rgba(15, 23, 42, 0.5)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const typography = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

export const elevation = {
  none: {},
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

/** Touch target minimum untuk kenyamanan & aksesibilitas. */
export const touchTarget = 44;

export const theme = {
  colors,
  typography,
  fontWeights,
  spacing,
  radius,
  elevation,
  touchTarget,
} as const;

export type Theme = typeof theme;
