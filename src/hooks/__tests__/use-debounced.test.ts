import { act, renderHook } from '@testing-library/react-native';
import { useDebounced } from '@/hooks/use-debounced';

describe('useDebounced — debounce input pencarian', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('mengembalikan nilai awal tanpa menunggu', async () => {
    const { result } = await renderHook(() => useDebounced('awal', 200));
    expect(result.current).toBe('awal');
  });

  it('menunda perubahan nilai sampai delay berlalu', async () => {
    const { result, rerender } = await renderHook(({ value }: { value: string }) => useDebounced(value, 200), {
      initialProps: { value: 'a' },
    });

    await rerender({ value: 'ab' });
    expect(result.current).toBe('a');

    await act(async () => {
      jest.advanceTimersByTime(199);
    });
    expect(result.current).toBe('a');

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('ab');
  });

  it('memakai delay default 300 ms', async () => {
    const { result, rerender } = await renderHook(({ value }: { value: string }) => useDebounced(value), {
      initialProps: { value: 'x' },
    });

    await rerender({ value: 'y' });
    await act(async () => {
      jest.advanceTimersByTime(299);
    });
    expect(result.current).toBe('x');

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('y');
  });

  it('membatalkan timer lama saat nilai berubah beruntun (hanya nilai terakhir)', async () => {
    const { result, rerender } = await renderHook(({ value }: { value: string }) => useDebounced(value, 100), {
      initialProps: { value: 'a' },
    });

    await rerender({ value: 'ab' });
    await act(async () => {
      jest.advanceTimersByTime(60);
    });
    await rerender({ value: 'abc' });
    await act(async () => {
      jest.advanceTimersByTime(60);
    });
    expect(result.current).toBe('a');
    await act(async () => {
      jest.advanceTimersByTime(40);
    });
    expect(result.current).toBe('abc');
  });

  it('membersihkan timer saat unmount (tidak ada memory leak)', async () => {
    const clearSpy = jest.spyOn(global, 'clearTimeout');
    const { rerender, unmount } = await renderHook(({ value }: { value: string }) => useDebounced(value, 100), {
      initialProps: { value: 'a' },
    });
    await rerender({ value: 'b' });
    const clearsBeforeUnmount = clearSpy.mock.calls.length;
    await unmount();
    // cleanup effect memanggil clearTimeout untuk timer debounce yang masih aktif
    expect(clearSpy.mock.calls.length).toBeGreaterThan(clearsBeforeUnmount);
    // setelah unmount, memajukan waktu tidak memicu pembaruan state
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    clearSpy.mockRestore();
  });
});
