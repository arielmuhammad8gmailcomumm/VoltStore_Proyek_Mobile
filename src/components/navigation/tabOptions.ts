import { Platform } from 'react-native';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { colors } from '@/constants/theme';

export const tabScreenOptions: BottomTabNavigationOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarStyle: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
  },
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
};
