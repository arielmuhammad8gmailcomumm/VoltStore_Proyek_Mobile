import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { useAppState, useOnForeground } from '@/hooks/use-app-state';

describe('useAppState & useOnForeground — lifecycle aplikasi', () => {
  let handler: ((state: AppStateStatus) => void) | undefined;
  let remove: jest.Mock;
  let spy: jest.SpyInstance;

  beforeEach(() => {
    handler = undefined;
    remove = jest.fn();
    spy = jest.spyOn(AppState, 'addEventListener').mockImplementation(((_type: string, cb: (s: AppStateStatus) => void) => {
      handler = cb;
      return { remove } as unknown as ReturnType<typeof AppState.addEventListener>;
    }) as typeof AppState.addEventListener);
  });

  afterEach(() => {
    spy.mockRestore();
  });

  it('useAppState mengembalikan status awal dari AppState.currentState', async () => {
    const original = AppState.currentState;
    Object.defineProperty(AppState, 'currentState', { value: 'background', configurable: true });
    try {
      const { result } = await renderHook(() => useAppState());
      expect(result.current).toBe('background');
    } finally {
      Object.defineProperty(AppState, 'currentState', { value: original, configurable: true });
    }
  });

  it('useAppState memperbarui status saat event change dan membersihkan listener saat unmount', async () => {
    const { result, unmount } = await renderHook(() => useAppState());
    await act(async () => {
      handler?.('background');
    });
    expect(result.current).toBe('background');
    await act(async () => {
      handler?.('active');
    });
    expect(result.current).toBe('active');
    await unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('useOnForeground tidak memanggil callback saat mount dalam keadaan active', async () => {
    const cb = jest.fn();
    await renderHook(() => useOnForeground(cb));
    expect(cb).not.toHaveBeenCalled();
  });

  it('useOnForeground memanggil callback hanya saat transisi background → active', async () => {
    const cb = jest.fn();
    await renderHook(() => useOnForeground(cb));

    await act(async () => {
      handler?.('background');
    });
    expect(cb).not.toHaveBeenCalled();

    await act(async () => {
      handler?.('active');
    });
    expect(cb).toHaveBeenCalledTimes(1);

    // tetap active → tidak dipanggil lagi
    await act(async () => {
      handler?.('active');
    });
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('useOnForeground selalu memakai callback terbaru', async () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();
    const { rerender } = await renderHook(({ cb }: { cb: () => void }) => useOnForeground(cb), {
      initialProps: { cb: cb1 },
    });

    await rerender({ cb: cb2 });
    await act(async () => {
      handler?.('background');
    });
    await act(async () => {
      handler?.('active');
    });
    expect(cb1).not.toHaveBeenCalled();
    expect(cb2).toHaveBeenCalledTimes(1);
  });
});
