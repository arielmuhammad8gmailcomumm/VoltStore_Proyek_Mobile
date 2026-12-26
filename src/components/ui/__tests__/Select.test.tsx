import { fireEvent, render, screen } from '@testing-library/react-native';
import { Select } from '@/components/ui';

const options = [
  { label: 'Kabel', value: 'c1' },
  { label: 'Lampu', value: 'c2' },
  { label: 'Saklar', value: 'c3' },
];

describe('Select', () => {
  it('merender field berlabel dengan nilai terpilih dan state collapsed', async () => {
    await render(<Select label="Kategori" value="c2" options={options} onChange={jest.fn()} />);
    const field = screen.getByRole('button', { name: 'Kategori' });
    expect(field).toHaveProp('accessibilityValue', { text: 'Lampu' });
    expect(field).toHaveProp('accessibilityState', { disabled: false, expanded: false });
  });

  it('menampilkan placeholder bila belum ada nilai', async () => {
    await render(<Select label="Kategori" value={null} options={options} onChange={jest.fn()} placeholder="Pilih kategori" />);
    expect(screen.getByRole('button', { name: 'Kategori' })).toHaveProp('accessibilityValue', { text: 'Pilih kategori' });
    expect(screen.getByText('Pilih kategori')).toBeOnTheScreen();
  });

  it('disabled: state disabled terbaca dan tidak membuka daftar', async () => {
    await render(<Select label="Kategori" value={null} options={options} onChange={jest.fn()} disabled />);
    const field = screen.getByRole('button', { name: 'Kategori' });
    expect(field).toBeDisabled();
    await fireEvent.press(field);
    expect(screen.queryByRole('button', { name: 'Lampu' })).toBeNull();
  });

  it('membuka daftar opsi, menandai opsi terpilih, dan memanggil onChange saat dipilih', async () => {
    const onChange = jest.fn();
    await render(<Select label="Kategori" value="c2" options={options} onChange={onChange} modalTitle="Pilih Kategori" />);

    await fireEvent.press(screen.getByRole('button', { name: 'Kategori' }));
    expect(screen.getByText('Pilih Kategori')).toBeOnTheScreen();

    const selectedOption = screen.getByRole('button', { name: 'Lampu' });
    expect(selectedOption).toBeSelected();

    await fireEvent.press(screen.getByRole('button', { name: 'Saklar' }));
    expect(onChange).toHaveBeenCalledWith('c3');
  });

  it('menutup daftar lewat tombol Tutup berlabel', async () => {
    await render(<Select label="Kategori" value={null} options={options} onChange={jest.fn()} modalTitle="Pilih Kategori" />);
    await fireEvent.press(screen.getByRole('button', { name: 'Kategori' }));
    // backdrop juga berlabel "Tutup" (tersembunyi dari screen reader saat sheet modal)
    expect(screen.getAllByRole('button', { name: 'Tutup', includeHiddenElements: true }).length).toBeGreaterThanOrEqual(2);
    await fireEvent.press(screen.getByRole('button', { name: 'Tutup' }));
    expect(screen.queryByText('Pilih Kategori')).toBeNull();
  });

  it('menampilkan error sebagai alert live region', async () => {
    await render(<Select label="Kategori" value={null} options={options} onChange={jest.fn()} error="Kategori wajib dipilih" />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Kategori wajib dipilih');
    expect(alert).toHaveProp('accessibilityLiveRegion', 'polite');
  });
});
