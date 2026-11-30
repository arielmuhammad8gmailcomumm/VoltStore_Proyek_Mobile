import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Card, Header, Input, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/AuthContext';
import { mapError } from '@/services/_helpers';
import { toast } from '@/stores/toast';

const schema = z.object({
  full_name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: '', email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const { needsConfirmation } = await signUp(values.email.trim(), values.password, values.full_name.trim());
      if (needsConfirmation) {
        toast('Akun dibuat. Cek email untuk konfirmasi sebelum login.', 'info');
        router.replace('/login');
      } else {
        toast('Registrasi berhasil. Akun default berperan Kasir.', 'success');
      }
    } catch (err) {
      toast(mapError(err).message, 'error');
    }
  };

  return (
    <Screen scroll>
      <Header title="Daftar Akun" subtitle="Akun baru otomatis berperan sebagai Kasir" showBack />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Controller
          control={control}
          name="full_name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Nama Lengkap"
              leftIcon="person-outline"
              placeholder="Nama karyawan"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.full_name?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              leftIcon="mail-outline"
              placeholder="nama@toko.id"
              autoCapitalize="none"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Kata Sandi"
              leftIcon="lock-closed-outline"
              placeholder="Minimal 6 karakter"
              isPassword
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
            />
          )}
        />
        <Button title="Daftar" onPress={handleSubmit(onSubmit)} loading={isSubmitting} fullWidth icon="person-add-outline" />

        <Card style={styles.note} elevationLevel="none">
          <Text variant="caption">
            Role hanya dapat diubah oleh Owner melalui menu Karyawan. Untuk akun Owner/Petugas Gudang pada demo,
            gunakan akun yang disediakan atau jalankan seed akun demo.
          </Text>
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: spacing.xl, backgroundColor: colors.surfaceAlt, borderStyle: 'dashed' },
});
