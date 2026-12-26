import { fireEvent, render, screen } from '@testing-library/react-native';
import { SearchBar } from '@/components/ui';

describe('SearchBar', () => {
  it('merender input dengan label placeholder dan meneruskan teks', async () => {
    const onChangeText = jest.fn();
    await render(<SearchBar value="" onChangeText={onChangeText} placeholder="Cari produk" />);
    const input = screen.getByLabelText('Cari produk');
    await fireEvent.changeText(input, 'lampu');
    expect(onChangeText).toHaveBeenCalledWith('lampu');
  });

  it('tombol bersihkan hanya muncul saat ada nilai dan mengosongkan input', async () => {
    const onChangeText = jest.fn();
    await render(<SearchBar value="" onChangeText={onChangeText} placeholder="Cari" />);
    expect(screen.queryByRole('button', { name: 'Bersihkan pencarian' })).toBeNull();

    await render(<SearchBar value="kabel" onChangeText={onChangeText} placeholder="Cari" />);
    const clearBtn = screen.getByRole('button', { name: 'Bersihkan pencarian' });
    await fireEvent.press(clearBtn);
    expect(onChangeText).toHaveBeenCalledWith('');
  });

  it('memanggil onSubmit saat tombol cari keyboard ditekan', async () => {
    const onSubmit = jest.fn();
    await render(<SearchBar value="kabel" onChangeText={jest.fn()} placeholder="Cari" onSubmit={onSubmit} />);
    await fireEvent(screen.getByLabelText('Cari'), 'submitEditing');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('ikon kanan berperan sebagai tombol berlabel', async () => {
    const onRightIconPress = jest.fn();
    await render(
      <SearchBar value="" onChangeText={jest.fn()} placeholder="Cari" rightIcon="barcode-outline" onRightIconPress={onRightIconPress} />
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Aksi pencarian' }));
    expect(onRightIconPress).toHaveBeenCalledTimes(1);
  });
});
