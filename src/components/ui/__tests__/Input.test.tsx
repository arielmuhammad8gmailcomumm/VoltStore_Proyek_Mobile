import { fireEvent, render, screen } from '@testing-library/react-native';
import { Input } from '@/components/ui';

describe('Input', () => {
  it('merender label dan meneruskan perubahan teks', async () => {
    const onChangeText = jest.fn();
    await render(<Input label="Email" value="" onChangeText={onChangeText} placeholder="nama@toko.id" />);
    const input = screen.getByLabelText('Email');
    expect(input).toBeOnTheScreen();
    await fireEvent.changeText(input, 'owner@voltstore.id');
    expect(onChangeText).toHaveBeenCalledWith('owner@voltstore.id');
  });

  it('menampilkan pesan error sebagai live region (role alert)', async () => {
    await render(<Input label="Email" error="Format email tidak valid" />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Format email tidak valid');
    expect(alert).toHaveProp('accessibilityLiveRegion', 'polite');
  });

  it('menampilkan hint bila tidak ada error', async () => {
    await render(<Input label="Diskon" hint="Isi 0 bila tanpa diskon" />);
    expect(screen.getByText('Isi 0 bila tanpa diskon')).toBeOnTheScreen();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('toggle kata sandi: mengubah secureTextEntry dan label aksesibilitas', async () => {
    await render(<Input label="Kata Sandi" isPassword value="rahasia" onChangeText={jest.fn()} />);
    expect(screen.getByLabelText('Kata Sandi')).toHaveProp('secureTextEntry', true);

    await fireEvent.press(screen.getByRole('button', { name: 'Tampilkan kata sandi' }));
    expect(screen.getByLabelText('Kata Sandi')).toHaveProp('secureTextEntry', false);
    expect(screen.getByRole('button', { name: 'Sembunyikan kata sandi' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Sembunyikan kata sandi' }));
    expect(screen.getByLabelText('Kata Sandi')).toHaveProp('secureTextEntry', true);
  });

  it('ikon kanan dengan onRightIconPress berperan sebagai tombol berlabel', async () => {
    const onRightIconPress = jest.fn();
    await render(<Input label="Email" rightIcon="close-circle" onRightIconPress={onRightIconPress} />);
    const btn = screen.getByRole('button', { name: 'Aksi Email' });
    await fireEvent.press(btn);
    expect(onRightIconPress).toHaveBeenCalledTimes(1);
  });

  it('ikon kanan tanpa handler tidak menjadi tombol', async () => {
    await render(<Input label="Email" rightIcon="mail-outline" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
