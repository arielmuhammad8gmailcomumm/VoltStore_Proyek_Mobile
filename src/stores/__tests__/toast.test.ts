import { toast, useToastStore } from '@/stores/toast';

describe('toast store (Zustand + auto dismiss)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useToastStore.setState({ toasts: [] });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('toast() menambahkan item dengan tipe default info', () => {
    toast('Halo');
    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0].message).toBe('Halo');
    expect(toasts[0].type).toBe('info');
  });

  it('toast() menyimpan tipe sukses/error dan id unik', () => {
    toast('Tersimpan', 'success');
    toast('Gagal', 'error');
    const toasts = useToastStore.getState().toasts;
    expect(toasts.map((t) => t.type)).toEqual(['success', 'error']);
    expect(toasts[0].id).not.toBe(toasts[1].id);
  });

  it('toast otomatis hilang setelah 3200 ms', () => {
    toast('Sementara', 'info');
    expect(useToastStore.getState().toasts).toHaveLength(1);
    jest.advanceTimersByTime(3199);
    expect(useToastStore.getState().toasts).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('dismiss menghapus toast berdasarkan id', () => {
    toast('A');
    toast('B');
    const [first] = useToastStore.getState().toasts;
    useToastStore.getState().dismiss(first.id);
    const remaining = useToastStore.getState().toasts;
    expect(remaining).toHaveLength(1);
    expect(remaining[0].message).toBe('B');
  });
});
