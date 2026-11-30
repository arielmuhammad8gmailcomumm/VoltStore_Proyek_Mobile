import { theme } from '@/constants/theme';

/**
 * Hook tema VoltStore. Aplikasi memakai mode terang yang konsisten,
 * sehingga hook ini hanya mengembalikan tema statis.
 */
export function useTheme() {
  return theme;
}
