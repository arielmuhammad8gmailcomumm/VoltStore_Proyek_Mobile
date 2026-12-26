import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { secureStorage } from '@/lib/storage';

const store = SecureStore as unknown as Record<string, jest.Mock>;

describe('secureStorage — adapter storage Supabase Auth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    store.getItemAsync.mockResolvedValue(null);
    store.setItemAsync.mockResolvedValue(undefined);
    store.deleteItemAsync.mockResolvedValue(undefined);
  });

  it('pada native (ios/android) memakai Expo SecureStore', async () => {
    store.getItemAsync.mockResolvedValue('token-abc');
    await expect(secureStorage.getItem('sb-key')).resolves.toBe('token-abc');
    expect(store.getItemAsync).toHaveBeenCalledWith('sb-key');

    await secureStorage.setItem('sb-key', 'token-baru');
    expect(store.setItemAsync).toHaveBeenCalledWith('sb-key', 'token-baru');

    await secureStorage.removeItem('sb-key');
    expect(store.deleteItemAsync).toHaveBeenCalledWith('sb-key');
  });

  it('pada web memakai localStorage', async () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    const backing = new Map<string, string>();
    const localStorageMock = {
      getItem: jest.fn((k: string) => backing.get(k) ?? null),
      setItem: jest.fn((k: string, v: string) => void backing.set(k, v)),
      removeItem: jest.fn((k: string) => void backing.delete(k)),
    };
    (globalThis as { localStorage?: unknown }).localStorage = localStorageMock;

    try {
      await secureStorage.setItem('k', 'v');
      expect(localStorageMock.setItem).toHaveBeenCalledWith('k', 'v');
      await expect(secureStorage.getItem('k')).resolves.toBe('v');
      await secureStorage.removeItem('k');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('k');
      expect(store.setItemAsync).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
      delete (globalThis as { localStorage?: unknown }).localStorage;
    }
  });
});
