import { renderHook } from '@testing-library/react-native';
import { useNetworkState } from 'expo-network';
import { useNetworkStatus } from '@/hooks/use-network';

jest.mock('expo-network', () => ({
  useNetworkState: jest.fn(),
}));

const stateMock = useNetworkState as unknown as jest.Mock;

describe('useNetworkStatus — deteksi offline real-time', () => {
  beforeEach(() => stateMock.mockReset());

  it('default online saat status jaringan belum diketahui ({})', async () => {
    stateMock.mockReturnValue({});
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current).toEqual({ isConnected: true, isInternetReachable: true, isOffline: false });
  });

  it('online saat isConnected true dan isInternetReachable true', async () => {
    stateMock.mockReturnValue({ isConnected: true, isInternetReachable: true });
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current.isOffline).toBe(false);
  });

  it('offline saat isConnected false', async () => {
    stateMock.mockReturnValue({ isConnected: false, isInternetReachable: false });
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current).toEqual({ isConnected: false, isInternetReachable: false, isOffline: true });
  });

  it('offline saat perangkat terhubung WiFi tetapi internet tidak terjangkau', async () => {
    stateMock.mockReturnValue({ isConnected: true, isInternetReachable: false });
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current.isConnected).toBe(true);
    expect(result.current.isInternetReachable).toBe(false);
    expect(result.current.isOffline).toBe(true);
  });

  it('online saat isConnected undefined tetapi isInternetReachable true', async () => {
    stateMock.mockReturnValue({ isConnected: undefined, isInternetReachable: true });
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current.isOffline).toBe(false);
  });
});
