import { useNetworkState } from 'expo-network';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  isOffline: boolean;
}

/**
 * Status koneksi jaringan perangkat (real-time melalui expo-network).
 * Dipakai untuk menampilkan banner offline & mencegah operasi tulis saat offline.
 */
export function useNetworkStatus(): NetworkStatus {
  const state = useNetworkState();
  const isConnected = state.isConnected ?? true;
  const isInternetReachable = state.isInternetReachable ?? true;
  return {
    isConnected,
    isInternetReachable,
    isOffline: !isConnected || isInternetReachable === false,
  };
}
