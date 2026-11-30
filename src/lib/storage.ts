import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Adapter storage untuk Supabase Auth.
 * Pada perangkat native token sesi disimpan di SecureStore (aman),
 * pada web memakai localStorage. Memenuhi interface `SupportedStorage`
 * yang diharapkan supabase-js.
 */
export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return globalThis.localStorage?.getItem(key) ?? null;
      } catch {
        return null;
      }
    }
    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.setItem(key, value);
      } catch {
        /* abaikan */
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        globalThis.localStorage?.removeItem(key);
      } catch {
        /* abaikan */
      }
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};
