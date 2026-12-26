import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui';

describe('States — loading / empty / error', () => {
  it('LoadingState menampilkan pesan default dan kustom', async () => {
    await render(<LoadingState />);
    expect(screen.getByText('Memuat data…')).toBeOnTheScreen();

    await render(<LoadingState message="Menyinkronkan stok…" />);
    expect(screen.getByText('Menyinkronkan stok…')).toBeOnTheScreen();
  });

  it('EmptyState menampilkan judul, pesan, dan tombol aksi opsional', async () => {
    const onAction = jest.fn();
    await render(<EmptyState title="Belum ada produk" message="Tambahkan produk dulu." actionLabel="Tambah Produk" onAction={onAction} />);
    expect(screen.getByText('Belum ada produk')).toBeOnTheScreen();
    expect(screen.getByText('Tambahkan produk dulu.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Tambah Produk' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('EmptyState tanpa action tidak merender tombol', async () => {
    await render(<EmptyState title="Kosong" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('ErrorState menampilkan pesan error dan tombol Coba Lagi memanggil onRetry', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState message="Tidak ada koneksi internet." onRetry={onRetry} />);
    expect(screen.getByText('Terjadi Kesalahan')).toBeOnTheScreen();
    expect(screen.getByText('Tidak ada koneksi internet.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('ErrorState tanpa onRetry tidak merender tombol', async () => {
    await render(<ErrorState message="Gagal memuat" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
