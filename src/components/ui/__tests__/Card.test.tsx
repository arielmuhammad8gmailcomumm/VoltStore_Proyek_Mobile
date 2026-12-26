import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Card } from '@/components/ui';

describe('Card', () => {
  it('tanpa onPress bukan tombol', async () => {
    await render(
      <Card>
        <Text>Isi kartu</Text>
      </Card>
    );
    expect(screen.getByText('Isi kartu')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('dengan onPress berperan sebagai button dan dapat ditekan', async () => {
    const onPress = jest.fn();
    await render(
      <Card onPress={onPress}>
        <Text>Lampu LED</Text>
      </Card>
    );
    const card = screen.getByRole('button', { name: 'Lampu LED' });
    await fireEvent.press(card);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('menerapkan style pada elemen terluar (regresi grid persen)', async () => {
    await render(
      <Card onPress={jest.fn()} style={{ width: '31%' }}>
        <Text>Item</Text>
      </Card>
    );
    expect(screen.getByRole('button', { name: 'Item' })).toHaveStyle({ width: '31%' });
  });
});
