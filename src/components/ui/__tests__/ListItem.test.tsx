import { fireEvent, render, screen } from '@testing-library/react-native';
import { ListItem } from '@/components/ui';

describe('ListItem', () => {
  it('menampilkan judul dan subjudul tanpa role tombol bila tanpa onPress', async () => {
    await render(<ListItem title="Produk A" subtitle="Stok 10 pcs" />);
    expect(screen.getByText('Produk A')).toBeOnTheScreen();
    expect(screen.getByText('Stok 10 pcs')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('dengan onPress berperan sebagai tombol dan memanggil onPress', async () => {
    const onPress = jest.fn();
    await render(<ListItem title="Profil" subtitle="Lihat data akun" showChevron onPress={onPress} />);
    const row = screen.getByRole('button', { name: /Profil/ });
    expect(row).toBeOnTheScreen();
    await fireEvent.press(row);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
