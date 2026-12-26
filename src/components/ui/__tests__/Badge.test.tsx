import { render, screen } from '@testing-library/react-native';
import { Badge } from '@/components/ui';

describe('Badge', () => {
  it('merender label dengan tone default neutral', async () => {
    await render(<Badge label="Aktif" />);
    expect(screen.getByText('Aktif')).toBeOnTheScreen();
  });

  it('merender semua tone tanpa error', async () => {
    await render(
      <>
        <Badge label="Netral" tone="neutral" />
        <Badge label="Utama" tone="primary" />
        <Badge label="Sukses" tone="success" icon="checkmark" />
        <Badge label="Peringatan" tone="warning" />
        <Badge label="Bahaya" tone="danger" />
        <Badge label="Info" tone="info" />
      </>
    );
    for (const label of ['Netral', 'Utama', 'Sukses', 'Peringatan', 'Bahaya', 'Info']) {
      expect(screen.getByText(label)).toBeOnTheScreen();
    }
  });
});
