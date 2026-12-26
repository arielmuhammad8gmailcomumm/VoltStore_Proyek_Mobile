import { act, render, screen } from '@testing-library/react-native';
import { ToastHost } from '@/components/ui';
import { toast, useToastStore } from '@/stores/toast';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }),
}));

describe('ToastHost — live region untuk pembaca layar', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useToastStore.setState({ toasts: [] });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('tidak merender apa pun saat tidak ada toast', async () => {
    await render(<ToastHost />);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('toast sukses tampil sebagai alert assertive dan hilang otomatis', async () => {
    await render(<ToastHost />);
    await act(async () => {
      toast('Transaksi berhasil disimpan.', 'success');
    });
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/Transaksi berhasil disimpan\./);
    expect(alert).toHaveProp('accessibilityLiveRegion', 'assertive');

    await act(async () => {
      jest.advanceTimersByTime(3200);
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('beberapa toast tampil bersamaan sesuai urutan', async () => {
    await render(<ToastHost />);
    await act(async () => {
      toast('Pertama', 'info');
      toast('Kedua', 'error');
    });
    const alerts = screen.getAllByRole('alert');
    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toHaveTextContent(/Pertama/);
    expect(alerts[1]).toHaveTextContent(/Kedua/);
  });
});
