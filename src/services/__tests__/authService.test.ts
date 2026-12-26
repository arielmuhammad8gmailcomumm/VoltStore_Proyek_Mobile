import { supabase } from '@/lib/supabase';
import { authService } from '@/services/authService';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}));

const fromMock = supabase.from as unknown as jest.Mock;
const authMock = supabase.auth as unknown as Record<string, jest.Mock>;

function query(result: { data?: unknown; error?: unknown }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'update', 'maybeSingle', 'single']) q[m] = jest.fn(() => q);
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('signIn mengembalikan userId saat berhasil', async () => {
    authMock.signInWithPassword.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    await expect(authService.signIn('owner@voltstore.id', 'Owner1234')).resolves.toEqual({ userId: 'u1' });
    expect(authMock.signInWithPassword).toHaveBeenCalledWith({ email: 'owner@voltstore.id', password: 'Owner1234' });
  });

  it('signIn memetakan kredensial salah', async () => {
    authMock.signInWithPassword.mockResolvedValue({ data: { user: null }, error: { message: 'Invalid login credentials' } });
    await expect(authService.signIn('x@y.com', 'salah')).rejects.toThrow('Email atau kata sandi salah.');
  });

  it('signIn melempar error bila user null tanpa error', async () => {
    authMock.signInWithPassword.mockResolvedValue({ data: { user: null }, error: null });
    await expect(authService.signIn('x@y.com', 'apapun')).rejects.toThrow('Login gagal. Silakan coba lagi.');
  });

  it('signUp mengirim full_name pada options.data', async () => {
    authMock.signUp.mockResolvedValue({ data: { user: { id: 'u2' } }, error: null });
    await expect(authService.signUp('a@b.com', 'rahasia1', 'Budi Santoso')).resolves.toEqual({ userId: 'u2' });
    expect(authMock.signUp).toHaveBeenCalledWith({
      email: 'a@b.com',
      password: 'rahasia1',
      options: { data: { full_name: 'Budi Santoso' } },
    });
  });

  it('signUp mengembalikan userId undefined bila user tidak dikembalikan', async () => {
    authMock.signUp.mockResolvedValue({ data: { user: null }, error: null });
    await expect(authService.signUp('a@b.com', 'rahasia1', 'Budi')).resolves.toEqual({ userId: undefined });
  });

  it('signOut memanggil auth.signOut', async () => {
    authMock.signOut.mockResolvedValue({ error: null });
    await expect(authService.signOut()).resolves.toBeUndefined();
    expect(authMock.signOut).toHaveBeenCalled();
  });

  it('resetPassword memakai deep link voltstore://reset-password', async () => {
    authMock.resetPasswordForEmail.mockResolvedValue({ error: null });
    await authService.resetPassword('a@b.com');
    expect(authMock.resetPasswordForEmail).toHaveBeenCalledWith('a@b.com', { redirectTo: 'voltstore://reset-password' });
  });

  it('getProfile mengembalikan profil atau null', async () => {
    const q = query({ data: { id: 'u1', full_name: 'Owner' }, error: null });
    fromMock.mockReturnValueOnce(q);
    await expect(authService.getProfile('u1')).resolves.toEqual({ id: 'u1', full_name: 'Owner' });
    expect(q.eq).toHaveBeenCalledWith('id', 'u1');

    fromMock.mockReturnValueOnce(query({ data: null, error: null }));
    await expect(authService.getProfile('x')).resolves.toBeNull();
  });

  it('updateProfile memperbarui kolom yang diizinkan', async () => {
    const q = query({ error: null });
    fromMock.mockReturnValueOnce(q);
    await authService.updateProfile('u1', { full_name: 'Budi', phone: '0812' });
    expect(q.update).toHaveBeenCalledWith({ full_name: 'Budi', phone: '0812' });
    expect(q.eq).toHaveBeenCalledWith('id', 'u1');
  });

  it('onAuthStateChange meneruskan userId / null dan mengembalikan subscription', async () => {
    let handler: ((event: string, session: { user: { id: string } } | null) => void) | undefined;
    const subscription = { unsubscribe: jest.fn() };
    authMock.onAuthStateChange.mockImplementation((cb) => {
      handler = cb;
      return { data: { subscription } };
    });
    const callback = jest.fn();
    const sub = authService.onAuthStateChange(callback);
    expect(sub).toBe(subscription);
    handler?.('SIGNED_IN', { user: { id: 'u1' } });
    handler?.('SIGNED_OUT', null);
    expect(callback).toHaveBeenNthCalledWith(1, 'u1');
    expect(callback).toHaveBeenNthCalledWith(2, null);
  });
});
