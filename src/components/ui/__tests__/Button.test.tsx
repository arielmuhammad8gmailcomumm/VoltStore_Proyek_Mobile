import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '@/components/ui';

describe('Button', () => {
  it('merender judul dan memiliki role button dengan label', async () => {
    await render(<Button title="Simpan" onPress={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeOnTheScreen();
    expect(screen.getByText('Simpan')).toBeOnTheScreen();
  });

  it('memanggil onPress saat ditekan', async () => {
    const onPress = jest.fn();
    await render(<Button title="Simpan" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Simpan' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('disabled: state disabled terbaca & onPress tidak dipanggil', async () => {
    const onPress = jest.fn();
    await render(<Button title="Simpan" onPress={onPress} disabled />);
    const btn = screen.getByRole('button', { name: 'Simpan' });
    expect(btn).toBeDisabled();
    await fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('loading: busy + disabled dan onPress tidak dipanggil', async () => {
    const onPress = jest.fn();
    await render(<Button title="Memproses" onPress={onPress} loading />);
    const btn = screen.getByRole('button', { name: 'Memproses' });
    expect(btn).toBeBusy();
    expect(btn).toBeDisabled();
    await fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('tetap dapat diakses (role/label) pada semua varian & ukuran', async () => {
    await render(
      <>
        <Button title="Primary" variant="primary" onPress={jest.fn()} />
        <Button title="Secondary" variant="secondary" size="sm" onPress={jest.fn()} />
        <Button title="Outline" variant="outline" onPress={jest.fn()} />
        <Button title="Ghost" variant="ghost" onPress={jest.fn()} />
        <Button title="Hapus" variant="danger" size="lg" icon="trash" onPress={jest.fn()} />
      </>
    );
    for (const name of ['Primary', 'Secondary', 'Outline', 'Ghost', 'Hapus']) {
      expect(screen.getByRole('button', { name })).toBeEnabled();
    }
  });
});
