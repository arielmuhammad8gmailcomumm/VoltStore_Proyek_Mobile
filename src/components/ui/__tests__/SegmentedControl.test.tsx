import { fireEvent, render, screen } from '@testing-library/react-native';
import { SegmentedControl } from '@/components/ui';

const options = [
  { label: '7 Hari', value: '7' },
  { label: '30 Hari', value: '30' },
  { label: 'Bulan Ini', value: 'month' },
];

describe('SegmentedControl', () => {
  it('merender tab berlabel dengan state terpilih yang benar', async () => {
    await render(<SegmentedControl options={options} value="30" onChange={jest.fn()} />);
    expect(screen.getByRole('tab', { name: '30 Hari' })).toBeSelected();
    expect(screen.getByRole('tab', { name: '7 Hari' })).not.toBeSelected();
    expect(screen.getByRole('tab', { name: 'Bulan Ini' })).toBeOnTheScreen();
  });

  it('menekan tab memanggil onChange dengan value-nya', async () => {
    const onChange = jest.fn();
    await render(<SegmentedControl options={options} value="7" onChange={onChange} />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Bulan Ini' }));
    expect(onChange).toHaveBeenCalledWith('month');
  });
});
