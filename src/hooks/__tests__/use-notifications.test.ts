import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { notifyLocal, useNotifications } from '@/hooks/use-notifications';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
}));

const notif = Notifications as unknown as Record<string, jest.Mock>;

describe('useNotifications — izin & notifikasi lokal', () => {
  beforeEach(() => {
    // Jangan hapus riwayat setNotificationHandler yang dipanggil saat modul dimuat.
    for (const key of Object.keys(notif)) {
      if (key !== 'setNotificationHandler') notif[key].mockClear?.();
    }
    notif.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: true });
    notif.requestPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    notif.scheduleNotificationAsync.mockResolvedValue('notif-id');
    notif.setNotificationChannelAsync.mockResolvedValue(undefined);
  });

  it('mendaftarkan handler foreground saat modul dimuat', () => {
    expect(notif.setNotificationHandler).toHaveBeenCalled();
  });

  it('membaca izin awal: granted true', async () => {
    notif.getPermissionsAsync.mockResolvedValue({ granted: true, canAskAgain: true });
    const { result } = await renderHook(() => useNotifications());
    await waitFor(() => expect(result.current.granted).toBe(true));
    expect(result.current.permissionDenied).toBe(false);
  });

  it('menandai permissionDenied bila izin ditolak permanen (canAskAgain false)', async () => {
    notif.getPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    const { result } = await renderHook(() => useNotifications());
    await waitFor(() => expect(result.current.permissionDenied).toBe(true));
    expect(result.current.granted).toBe(false);
  });

  it('requestPermission meminta izin dan mengembalikan hasilnya', async () => {
    const { result } = await renderHook(() => useNotifications());
    await waitFor(() => expect(notif.getPermissionsAsync).toHaveBeenCalled());

    let granted = false;
    await act(async () => {
      granted = await result.current.requestPermission();
    });
    expect(notif.requestPermissionsAsync).toHaveBeenCalled();
    expect(granted).toBe(true);
    expect(result.current.granted).toBe(true);
    expect(result.current.permissionDenied).toBe(false);
  });

  it('requestPermission menandai ditolak permanen', async () => {
    notif.requestPermissionsAsync.mockResolvedValue({ granted: false, canAskAgain: false });
    const { result } = await renderHook(() => useNotifications());
    await waitFor(() => expect(notif.getPermissionsAsync).toHaveBeenCalled());

    let granted = true;
    await act(async () => {
      granted = await result.current.requestPermission();
    });
    expect(granted).toBe(false);
    expect(result.current.granted).toBe(false);
    expect(result.current.permissionDenied).toBe(true);
  });

  it('notify menjadwalkan notifikasi lokal dengan data', async () => {
    const { result } = await renderHook(() => useNotifications());
    await waitFor(() => expect(notif.getPermissionsAsync).toHaveBeenCalled());
    await act(async () => {
      await result.current.notify('Stok Kritis', 'Lampu mencapai stok minimum', { product_id: 'p1' });
    });
    expect(notif.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 'Stok Kritis', body: 'Lampu mencapai stok minimum', data: { product_id: 'p1' } },
      trigger: null,
    });
  });

  it('notifyLocal dapat dipanggil di luar komponen', async () => {
    await notifyLocal('Judul', 'Isi');
    expect(notif.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 'Judul', body: 'Isi', data: {} },
      trigger: null,
    });
  });
});
