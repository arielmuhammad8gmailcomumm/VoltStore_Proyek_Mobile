import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Modal } from '@/components/ui';

describe('Modal', () => {
  it('tidak menampilkan konten saat visible=false', async () => {
    await render(
      <Modal visible={false} onClose={jest.fn()} title="Detail">
        <Text>Isi modal</Text>
      </Modal>
    );
    expect(screen.queryByText('Isi modal')).toBeNull();
  });

  it('menampilkan judul & konten saat visible dan menutup lewat tombol Tutup berlabel', async () => {
    const onClose = jest.fn();
    await render(
      <Modal visible onClose={onClose} title="Detail Produk">
        <Text>Isi modal</Text>
      </Modal>
    );
    expect(screen.getByText('Detail Produk')).toBeOnTheScreen();
    expect(screen.getByText('Isi modal')).toBeOnTheScreen();

    const closeButton = screen.getByRole('button', { name: 'Tutup' });
    await fireEvent.press(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('backdrop tersedia di tree aksesibilitas (tersembunyi dari screen reader saat sheet modal) dan menutup modal', async () => {
    const onClose = jest.fn();
    await render(
      <Modal visible onClose={onClose} title="Detail">
        <Text>Isi</Text>
      </Modal>
    );
    const buttons = screen.getAllByRole('button', { name: 'Tutup', includeHiddenElements: true });
    expect(buttons).toHaveLength(2); // backdrop + tombol X
    const backdrop = buttons[0];
    expect(backdrop).toHaveProp('accessibilityRole', 'button');
    await fireEvent.press(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('tanpa judul tetap merender konten dan backdrop berlabel Tutup', async () => {
    const onClose = jest.fn();
    await render(
      <Modal visible onClose={onClose}>
        <Text>Tanpa judul</Text>
      </Modal>
    );
    expect(screen.getByText('Tanpa judul')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Tutup' })).toBeNull(); // tidak ada tombol X
    const backdrop = screen.getByRole('button', { name: 'Tutup', includeHiddenElements: true });
    await fireEvent.press(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
